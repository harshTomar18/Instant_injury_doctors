import { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import AdminTable from '../components/AdminTable';

export default function SitemapAdminPage() {
  const [info, setInfo] = useState(null);

  useEffect(() => {
    adminApi.getSitemapInfo().then(setInfo);
  }, []);

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Sitemap &amp; Indexable URLs</h1>
          <p>Dynamic XML sitemaps and llms.txt generated directly from published MongoDB records.</p>
        </div>
      </div>

      <div className="admin-card">
        <AdminTable
          columns={[
            { key: 'name', label: 'Feed' },
            { key: 'url', label: 'URL' },
            { key: 'count', label: 'Included Items' },
            {
              key: 'open',
              label: 'Inspect',
              render: (r) => (
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="admin-action-btn" title="Open XML">
                  <ExternalLink size={17} />
                </a>
              ),
            },
          ]}
          rows={info?.sitemaps || []}
        />
      </div>
    </div>
  );
}
