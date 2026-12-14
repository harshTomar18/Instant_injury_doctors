import mongoose from 'mongoose';

const locationPageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    group: { type: String, default: 'Injury Care', trim: true, index: true },
    location: { type: String, default: '', trim: true, index: true },
    city: { type: String, default: '', trim: true },
    state: { type: String, default: 'NY', trim: true },
    templateType: {
      type: String,
      enum: ['landing', 'specialty_detail'],
      default: 'landing',
    },
    hero: {
      badge: { type: String, default: '' },
      h1: { type: String, default: '' },
      accentText: { type: String, default: '' },
      suffixText: { type: String, default: '' },
      lead: { type: String, default: '' },
      image: { type: String, default: '/assets/specialties/pain-management-1024x683.png' },
      bgImage: { type: String, default: '/assets/hero/ljablcjsfd-ca.webp' },
    },
    about: {
      badge: { type: String, default: '' },
      titlePrefix: { type: String, default: '' },
      titleAccent: { type: String, default: '' },
      paragraphs: { type: [String], default: [] },
      aboutHtml: { type: String, default: '' },
      image: { type: String, default: '' },
      imageTag: { type: String, default: '' },
      calloutTitle: { type: String, default: '' },
      calloutSub: { type: String, default: '' },
    },
    trustItems: { type: [String], default: [] },
    conditions: {
      type: [{ title: String, description: String, image: { type: String, default: '' } }],
      default: [],
    },
    steps: {
      type: [{ title: String, description: String }],
      default: [],
    },
    stats: {
      type: [{ value: String, label: String }],
      default: [],
    },
    blocks: {
      type: [{ tag: String, text: String }],
      default: [],
    },
    faqs: {
      type: [{ q: String, a: String }],
      default: [],
    },
    seo: {
      title: { type: String, default: '' },
      description: { type: String, default: '' },
      keywords: { type: String, default: '' },
      canonical: { type: String, default: '' },
      ogImage: { type: String, default: '' },
      noIndex: { type: Boolean, default: false },
      schemaJson: { type: String, default: '' },
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'published',
      index: true,
    },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const LocationPage = mongoose.model('LocationPage', locationPageSchema);
