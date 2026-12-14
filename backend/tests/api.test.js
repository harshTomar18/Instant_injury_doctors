import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_123456789012345678901234567890';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_1234567890123456789012345';
process.env.ADMIN_EMAIL = 'superadmin@test.local';
process.env.ADMIN_PASSWORD = 'SuperAdminTest123!';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/placeholder';
process.env.APP_URL = 'http://localhost:5173';
process.env.FRONTEND_URL = 'http://localhost:5173';
process.env.BACKEND_URL = 'http://localhost:5000';

const { createApp } = await import('../src/app.js');
const { seedSuperAdminIfNeeded } = await import('../src/modules/auth/auth.service.js');
const { publishDueScheduledBlogs } = await import('../src/jobs/scheduledPublisher.js');
const { injectSeoIntoHtml, resolveSeoForPath } = await import('../src/middleware/ssrSeo.middleware.js');

let mongod;
let app;
let superToken;
let editorToken;

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await seedSuperAdminIfNeeded();
  app = createApp();

  const loginRes = await request(app)
    .post('/api/admin/auth/login')
    .send({ email: 'superadmin@test.local', password: 'SuperAdminTest123!' });
  assert.equal(loginRes.status, 200);
  superToken = loginRes.body.data.accessToken;

  const edRes = await request(app)
    .post('/api/admin/users')
    .set('Authorization', `Bearer ${superToken}`)
    .send({
      name: 'Editor User',
      email: 'editor@test.local',
      password: 'EditorPass123!',
      role: 'editor',
    });
  assert.equal(edRes.status, 201);

  const edLogin = await request(app)
    .post('/api/admin/auth/login')
    .send({ email: 'editor@test.local', password: 'EditorPass123!' });
  editorToken = edLogin.body.data.accessToken;
});

after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('Auth & RBAC', () => {
  it('rejects unauthenticated access to protected admin routes', async () => {
    const res = await request(app).get('/api/admin/dashboard');
    assert.equal(res.status, 401);
  });

  it('rejects invalid login without user enumeration', async () => {
    const res = await request(app)
      .post('/api/admin/auth/login')
      .send({ email: 'nobody@test.local', password: 'WrongPassword1!' });
    assert.equal(res.status, 401);
    assert.equal(res.body.message, 'Invalid email or password');
  });

  it('enforces RBAC: editor cannot access settings or create providers', async () => {
    const sRes = await request(app)
      .get('/api/admin/settings')
      .set('Authorization', `Bearer ${editorToken}`);
    assert.equal(sRes.status, 403);

    const pRes = await request(app)
      .post('/api/admin/providers')
      .set('Authorization', `Bearer ${editorToken}`)
      .send({ name: 'Dr Test', specialty: 'Pain Management' });
    assert.equal(pRes.status, 403);
  });
});

describe('Providers & CSV Import/Export', () => {
  it('creates, lists, toggles, and exports providers', async () => {
    const createRes = await request(app)
      .post('/api/admin/providers')
      .set('Authorization', `Bearer ${superToken}`)
      .send({
        name: 'Dr. Jane Doe',
        specialty: 'Pain Management',
        borough: 'Manhattan',
        rating: 4.9,
        reviews: 50,
        badges: ['Same-Day', 'No-Fault'],
      });
    assert.equal(createRes.status, 201);
    const providerId = createRes.body.data._id;

    const pubRes = await request(app).get('/api/providers?specialty=Pain');
    assert.equal(pubRes.status, 200);
    assert.equal(pubRes.body.data.some((p) => p.name === 'Dr. Jane Doe'), true);

    const toggleRes = await request(app)
      .patch(`/api/admin/providers/${providerId}/toggle/featured`)
      .set('Authorization', `Bearer ${superToken}`);
    assert.equal(toggleRes.status, 200);
    assert.equal(toggleRes.body.data.featured, true);

    const csvRes = await request(app)
      .get('/api/admin/providers/export')
      .set('Authorization', `Bearer ${superToken}`);
    assert.equal(csvRes.status, 200);
    assert.ok(csvRes.text.includes('Dr. Jane Doe'));
  });

  it('imports CSV with semicolon arrays and row-level error reporting', async () => {
    const csv = [
      'name,specialty,borough,rating,reviews,badges,featured,verified,isActive',
      'Dr. CSV Import,Orthopedics,Brooklyn,4.7,22,"Same-Day; Workers\' Comp",true,yes,1',
      ',Orthopedics,Queens,4.5,10,Same-Day,false,true,true',
    ].join('\n');

    const res = await request(app)
      .post('/api/admin/providers/import')
      .set('Authorization', `Bearer ${superToken}`)
      .attach('file', Buffer.from(csv, 'utf8'), 'providers.csv');

    assert.equal(res.status, 200);
    assert.equal(res.body.data.created, 1);
    assert.equal(res.body.data.skipped, 1);
    assert.equal(res.body.data.errors.length, 1);
  });
});

describe('Appointments & Doctor Inquiries', () => {
  it('submits appointment, prevents duplicate within 15m, and updates status', async () => {
    const payload = {
      patientName: 'John Patient',
      phone: '555-123-4567',
      email: 'john@example.com',
      zipCode: '10001',
      caseType: 'Auto Accident',
    };
    const r1 = await request(app).post('/api/appointments').send(payload);
    assert.equal(r1.status, 201);

    const r2 = await request(app).post('/api/appointments').send(payload);
    assert.equal(r2.status, 409);

    const upd = await request(app)
      .patch(`/api/admin/appointments/${r1.body.data.id}`)
      .set('Authorization', `Bearer ${superToken}`)
      .send({ status: 'confirmed', note: 'Verified insurance' });
    assert.equal(upd.status, 200);
    assert.equal(upd.body.data.status, 'confirmed');
    assert.equal(upd.body.data.history.length, 2);
  });

  it('submits and exports doctor inquiry', async () => {
    const res = await request(app).post('/api/doctor-inquiries').send({
      fullName: 'Dr. Partner',
      email: 'partner@clinic.com',
      phone: '555-987-6543',
      specialty: 'Chiropractic',
      practiceName: 'NYC Spine',
    });
    assert.equal(res.status, 201);

    const exp = await request(app)
      .get('/api/admin/doctor-inquiries/export')
      .set('Authorization', `Bearer ${superToken}`);
    assert.equal(exp.status, 200);
    assert.ok(exp.text.includes('Dr. Partner'));
  });
});

describe('Blogs, Locations, FAQs, Master, PageContent', () => {
  it('sanitizes XSS, hides drafts publicly, and publishes scheduled blogs', async () => {
    const draft = await request(app)
      .post('/api/admin/blogs')
      .set('Authorization', `Bearer ${editorToken}`)
      .send({
        title: 'Scheduled XSS Test',
        contentHtml: '<p>Safe text</p><script>alert(1)</script>',
        status: 'scheduled',
        scheduledAt: new Date(Date.now() - 60000).toISOString(),
      });
    assert.equal(draft.status, 201);
    assert.ok(!draft.body.data.contentHtml.includes('<script>'));

    const pubBefore = await request(app).get(`/api/blogs/${draft.body.data.slug}`);
    assert.equal(pubBefore.status, 404);

    await publishDueScheduledBlogs();

    const pubAfter = await request(app).get(`/api/blogs/${draft.body.data.slug}`);
    assert.equal(pubAfter.status, 200);
  });

  it('hides draft location pages from public routes', async () => {
    const res = await request(app)
      .post('/api/admin/location-pages')
      .set('Authorization', `Bearer ${superToken}`)
      .send({ name: 'Draft Location', slug: 'draft-location', status: 'draft' });
    assert.equal(res.status, 201);

    const pub = await request(app).get('/api/location-pages/draft-location');
    assert.equal(pub.status, 404);
  });

  it('prevents deleting master data still referenced by a provider', async () => {
    const m = await request(app)
      .post('/api/admin/master')
      .set('Authorization', `Bearer ${superToken}`)
      .send({ type: 'specialty', name: 'Pain Management' });
    assert.equal(m.status, 201);

    const del = await request(app)
      .delete(`/api/admin/master/${m.body.data._id}`)
      .set('Authorization', `Bearer ${superToken}`);
    assert.equal(del.status, 409);
  });

  it('validates JSON-LD on page content', async () => {
    const bad = await request(app)
      .put('/api/admin/page-content/home')
      .set('Authorization', `Bearer ${superToken}`)
      .send({ seo: { schemaJson: '{not-valid-json' } });
    assert.equal(bad.status, 400);
  });
});

describe('Redirects, Media, Sitemaps & SSR SEO', () => {
  it('blocks open redirects & loops, executes 301 internal redirects', async () => {
    const open = await request(app)
      .post('/api/admin/redirects')
      .set('Authorization', `Bearer ${superToken}`)
      .send({ sourceUrl: '/old', destinationUrl: 'https://evil.com' });
    assert.equal(open.status, 400);

    const ok = await request(app)
      .post('/api/admin/redirects')
      .set('Authorization', `Bearer ${superToken}`)
      .send({ sourceUrl: '/old-page', destinationUrl: '/providers' });
    assert.equal(ok.status, 201);

    const hit = await request(app).get('/old-page/');
    assert.equal(hit.status, 301);
    assert.equal(hit.headers.location, '/providers/');
  });

  it('rejects spoofed non-image uploads and accepts valid PNG', async () => {
    const fake = await request(app)
      .post('/api/admin/upload')
      .set('Authorization', `Bearer ${superToken}`)
      .attach('file', Buffer.from('<script>alert(1)</script>'), 'evil.png');
    assert.equal(fake.status, 400);

    const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const valid = await request(app)
      .post('/api/admin/upload')
      .set('Authorization', `Bearer ${superToken}`)
      .attach('file', pngHeader, 'ok.png');
    assert.equal(valid.status, 201);

    const del = await request(app)
      .delete(`/api/admin/media/${valid.body.data._id}`)
      .set('Authorization', `Bearer ${superToken}`);
    assert.equal(del.status, 200);
  });

  it('serves dynamic XML sitemap index, child sitemaps, XSL, and llms.txt', async () => {
    const idx = await request(app).get('/sitemap.xml');
    assert.equal(idx.status, 200);
    assert.ok(idx.text.includes('<sitemapindex'));

    const blogsSm = await request(app).get('/sitemap-blogs.xml');
    assert.equal(blogsSm.status, 200);
    assert.ok(blogsSm.text.includes('scheduled-xss-test'));

    const xsl = await request(app).get('/sitemap.xsl');
    assert.equal(xsl.status, 200);

    const llms = await request(app).get('/llms.txt');
    assert.equal(llms.status, 200);
  });

  it('injects unique SSR SEO tags without duplicates', async () => {
    const seo = await resolveSeoForPath('/scheduled-xss-test/');
    const html = '<html><head><title>Old</title><link rel="canonical" href="/old" /></head><body></body></html>';
    const out = injectSeoIntoHtml(html, seo);
    assert.equal(out.match(/<title>/g)?.length, 1);
    assert.equal(out.match(/rel="canonical"/g)?.length, 1);
    assert.ok(out.includes('Scheduled XSS Test'));
  });
});
