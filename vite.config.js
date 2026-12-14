import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react-router')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/lucide-react') || id.includes('node_modules/react-icons')) {
            return 'vendor-icons';
          }
          if (id.includes('node_modules/axios')) {
            return 'vendor-net';
          }
        },
      },
    },
  },
  server: {
    port: 5175,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5150',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:5150',
        changeOrigin: true,
      },
      '/robots.txt': 'http://localhost:5150',
      '/sitemap.xml': 'http://localhost:5150',
      '/sitemap.xsl': 'http://localhost:5150',
      '/sitemap-pages.xml': 'http://localhost:5150',
      '/sitemap-specialties.xml': 'http://localhost:5150',
      '/sitemap-insurance.xml': 'http://localhost:5150',
      '/sitemap-locations.xml': 'http://localhost:5150',
      '/sitemap-categories.xml': 'http://localhost:5150',
      '/sitemap-blogs.xml': 'http://localhost:5150',
      '/llms.txt': 'http://localhost:5150',
      '/llms-full.txt': 'http://localhost:5150',
    },
  },
});
