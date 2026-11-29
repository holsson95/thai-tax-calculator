import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

// Import the Vite SSR bundle (built by `BUILD_SSR=1 vite build --ssr src/entry-server.tsx`)
const { render, articles } = await import('../dist-ssr/entry-server.js');

const template = readFileSync(resolve(root, 'docs/index.html'), 'utf-8');

const routes = [
  '/',
  '/monthly-withholding',
  '/annual-tax',
  '/foreign-income-tax-calculator',
  '/tax-free-remittance-calculator',
  '/180-day-residency-counter',
  '/articles',
  '/faq',
  '/search',
  '/privacy',
  '/about',
  '/methodology',
  '/sources',
  '/tax-examples',
  '/thailand-tax-2026',
  '/contact',
  '/how-this-site-is-funded',
  '/thank-you',
  ...articles.map((a) => `/articles/${a.slug}`),
];

const SITE_URL = 'https://mythaitaxes.com';

// --- Prerender pages ---
for (const route of routes) {
  const { html: appHtml, helmetTags } = render(route);

  let fullHtml = template.replace(
    '<div id="root"></div>',
    `<div id="root">${appHtml}</div>`
  );
  // A page that sets its own preview image replaces the site-wide default in index.html
  // (both are 1200x630, so the default width/height tags stay).
  if (helmetTags && helmetTags.includes('property="og:image"')) {
    fullHtml = fullHtml
      .replace(/\s*<meta property="og:image" content="[^"]*" \/>/, '')
      .replace(/\s*<meta property="og:image:alt" content="[^"]*" \/>/, '')
      .replace(/\s*<meta name="twitter:image" content="[^"]*" \/>/, '');
  }
  if (helmetTags) {
    fullHtml = fullHtml.replace(
      '<title>Thai Tax Calculator</title>',
      helmetTags
    );
  }

  const outDir =
    route === '/' ? resolve(root, 'docs') : resolve(root, `docs${route}`);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(resolve(outDir, 'index.html'), fullHtml);
  console.log(`Pre-rendered: ${route}`);
}

// --- Generate sitemap.xml ---
const today = new Date().toISOString().split('T')[0];

const staticRoutes = ['/', '/monthly-withholding/', '/annual-tax/', '/foreign-income-tax-calculator/', '/tax-free-remittance-calculator/', '/180-day-residency-counter/', '/articles/', '/faq/', '/about/', '/methodology/', '/sources/', '/tax-examples/', '/thailand-tax-2026/', '/contact/', '/how-this-site-is-funded/'];
const articleRoutes = articles.map((a) => `/articles/${a.slug}/`);

const sitemapEntries = [
  ...staticRoutes.map(
    (r) =>
      `  <url>\n    <loc>${SITE_URL}${r}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${r === '/' ? '1.0' : '0.8'}</priority>\n  </url>`
  ),
  ...articles.map(
    (a) =>
      `  <url>\n    <loc>${SITE_URL}/articles/${a.slug}/</loc>\n    <lastmod>${a.updatedAt || a.publishedAt}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`
  ),
].join('\n');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries}
</urlset>`;

writeFileSync(resolve(root, 'docs/sitemap.xml'), sitemap);
console.log('Generated: docs/sitemap.xml');

console.log(`\nDone. ${routes.length} pages pre-rendered.`);
