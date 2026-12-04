import { useEffect } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';

export interface FAQSchemaItem {
  question: string;
  answer: string;
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface PageSEOOptions {
  title: string;
  description: string;
  path: string;
  appCategory?: string;
  isTool?: boolean;
  noIndex?: boolean;
  faqs?: FAQSchemaItem[];
  breadcrumbs?: BreadcrumbItem[];
}

function upsertMeta(selector: string, attrs: Record<string, string>, content: string) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function usePageSEO(options: PageSEOOptions) {
  useEffect(() => {
    const origin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : SITE_CONFIG.siteUrl;
    const canonicalUrl = `${origin}${options.path}`;

    document.title = options.title;
    upsertMeta('meta[name="description"]', { name: 'description' }, options.description);
    upsertMeta(
      'meta[name="robots"]',
      { name: 'robots' },
      options.noIndex ? 'noindex, follow' : 'index, follow'
    );
    upsertMeta('meta[property="og:title"]', { property: 'og:title' }, options.title);
    upsertMeta(
      'meta[property="og:description"]',
      { property: 'og:description' },
      options.description
    );
    upsertMeta('meta[property="og:url"]', { property: 'og:url' }, canonicalUrl);
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, options.title);
    upsertMeta(
      'meta[name="twitter:description"]',
      { name: 'twitter:description' },
      options.description
    );

    let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    // Build JSON-LD structured data array
    const schemas: Record<string, unknown>[] = [];

    if (options.isTool) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: options.title,
        url: canonicalUrl,
        applicationCategory: options.appCategory || 'BusinessApplication',
        operatingSystem: 'All',
        description: options.description,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        publisher: {
          '@type': 'Organization',
          name: SITE_CONFIG.siteName,
          url: origin,
        },
      });
    }

    if (options.breadcrumbs && options.breadcrumbs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: options.breadcrumbs.map((crumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.name,
          item: `${origin}${crumb.path}`,
        })),
      });
    }

    if (options.faqs && options.faqs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: options.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }

    const existingScripts = document.head.querySelectorAll('script[data-page-schema="true"]');
    existingScripts.forEach((node) => node.remove());

    for (const schema of schemas) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.dataset.pageSchema = 'true';
      script.text = JSON.stringify(schema);
      document.head.appendChild(script);
    }

    return () => {
      const scripts = document.head.querySelectorAll('script[data-page-schema="true"]');
      scripts.forEach((node) => node.remove());
    };
  }, [
    options.title,
    options.description,
    options.path,
    options.appCategory,
    options.isTool,
    options.noIndex,
    options.faqs,
    options.breadcrumbs,
  ]);
}
