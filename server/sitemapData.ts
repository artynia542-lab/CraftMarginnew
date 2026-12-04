/**
 * Canonical Routes Manifest for Sitemap Generation
 */

export const SITE_ROUTES: Array<{ path: string; priority: string; changefreq: string }> = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/tools/etsy-fee-calculator', priority: '0.9', changefreq: 'weekly' },
  { path: '/tools/etsy-price-calculator', priority: '0.9', changefreq: 'weekly' },
  { path: '/tools/etsy-profit-calculator', priority: '0.9', changefreq: 'weekly' },
  { path: '/tools/ai-title-generator', priority: '0.8', changefreq: 'weekly' },
  { path: '/tools/ai-tags-generator', priority: '0.8', changefreq: 'weekly' },
  { path: '/tools/ai-description-generator', priority: '0.8', changefreq: 'weekly' },
  { path: '/tools/ai-shop-name-generator', priority: '0.8', changefreq: 'weekly' },
  { path: '/tools/ai-customer-reply-generator', priority: '0.8', changefreq: 'weekly' },
  { path: '/tools/pinterest-generator', priority: '0.8', changefreq: 'weekly' },
  { path: '/blog', priority: '0.7', changefreq: 'weekly' },
  { path: '/blog/etsy-fee-breakdown-and-margin-math', priority: '0.6', changefreq: 'monthly' },
  { path: '/blog/how-to-price-handmade-goods-for-offsite-ads', priority: '0.6', changefreq: 'monthly' },
  { path: '/blog/etsy-13-tags-long-tail-seo-framework', priority: '0.6', changefreq: 'monthly' },
  { path: '/blog/turning-etsy-listings-into-pinterest-traffic', priority: '0.6', changefreq: 'monthly' },
  { path: '/blog/handling-difficult-etsy-buyer-messages-professionally', priority: '0.6', changefreq: 'monthly' },
  { path: '/about', priority: '0.5', changefreq: 'monthly' },
  { path: '/contact', priority: '0.5', changefreq: 'monthly' },
  { path: '/privacy-policy', priority: '0.3', changefreq: 'yearly' },
  { path: '/terms-of-service', priority: '0.3', changefreq: 'yearly' },
  { path: '/cookie-policy', priority: '0.3', changefreq: 'yearly' },
  { path: '/disclaimer', priority: '0.3', changefreq: 'yearly' },
];
