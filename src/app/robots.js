import { siteUrl } from '@/components/site/ui';

export default function robots() {
  const url = siteUrl();
  // Demo / staging deployments: set SITE_NOINDEX=1 to keep search engines out.
  if (process.env.SITE_NOINDEX === '1') {
    return { rules: [{ userAgent: '*', disallow: '/' }] };
  }
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/thank-you'] }],
    sitemap: `${url}/sitemap.xml`,
    host: url,
  };
}
