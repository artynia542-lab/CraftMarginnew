import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, FileText } from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import { SITE_CONFIG } from '../config/siteConfig';
import { BLOG_OUTLINES } from '../data/blogOutlines';
import { usePageSEO } from '../hooks/usePageSEO';

export function BlogPage() {
  const { slug } = useParams<{ slug?: string }>();
  const activeOutline = slug ? BLOG_OUTLINES.find((b) => b.slug === slug) : undefined;

  usePageSEO({
    title: activeOutline
      ? `${activeOutline.title} | ${SITE_CONFIG.siteName}`
      : `Etsy Seller Article Outlines & Playbooks | ${SITE_CONFIG.siteName}`,
    description: activeOutline
      ? activeOutline.summary
      : 'Five structured, practical editorial outlines covering Etsy fees, Offsite Ads pricing, 13-tag SEO, Pinterest traffic, and buyer support.',
    path: activeOutline ? `/blog/${activeOutline.slug}` : '/blog',
    breadcrumbs: activeOutline
      ? [
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: activeOutline.title, path: `/blog/${activeOutline.slug}` },
        ]
      : [
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
        ],
  });

  if (slug && !activeOutline) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Article Outline Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          The requested outline could not be found. Browse all five starter outlines below.
        </p>
        <Link
          to="/blog"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#F1641E] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Seller Outlines</span>
        </Link>
      </div>
    );
  }

  if (activeOutline) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All 5 Starter Article Outlines</span>
        </Link>

        <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 dark:border-slate-800 dark:bg-slate-900/75">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Editorial Outline</span>
            <span aria-hidden="true">·</span>
            <span>Target Keyword: {activeOutline.targetKeyword}</span>
            <span aria-hidden="true">·</span>
            <span>{activeOutline.estimatedReadTime}</span>
          </div>

          <h1 className="text-balance mt-3 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
            {activeOutline.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {activeOutline.summary}
          </p>

          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
            <strong>Audience:</strong> {activeOutline.audience}.{' '}
            <span>{activeOutline.editorialNotes}</span>
          </div>

          <div className="mt-8 space-y-6">
            {activeOutline.outlineSections.map((sec) => (
              <section
                key={sec.heading}
                className="rounded-xl border border-slate-200/80 p-5 dark:border-slate-800"
              >
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {sec.heading}
                </h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {sec.bullets.map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/70">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Companion Interactive Tool
              </p>
              <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                {activeOutline.relatedToolName}
              </p>
            </div>
            <Link
              to={activeOutline.relatedToolPath}
              className="btn-shimmer inline-flex items-center gap-2 rounded-xl bg-[#F1641E] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#d95615]"
            >
              <span>Open Tool</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </article>

        <AdSlot slotId={SITE_CONFIG.adsense.slots.preFooter} format="horizontal" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="max-w-3xl">
        <h1 className="text-balance font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
          Seller Guides &amp; 5 Starter Article Outlines
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Structured editorial blueprints ready to expand into full original posts—each mapped to
          real Etsy seller questions and paired directly with our calculators and AI tools.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        {BLOG_OUTLINES.map((outline) => (
          <article
            key={outline.slug}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-transform duration-150 hover:-translate-y-0.5 dark:border-slate-800 dark:bg-slate-900/75"
          >
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <FileText className="h-3.5 w-3.5 text-[#F1641E]" />
                <span>{outline.estimatedReadTime}</span>
                <span aria-hidden="true">·</span>
                <span>{outline.targetKeyword}</span>
              </div>

              <h2 className="mt-2.5 font-display text-xl font-bold leading-snug text-slate-900 dark:text-white">
                <Link to={`/blog/${outline.slug}`} className="hover:text-[#F1641E]">
                  {outline.title}
                </Link>
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {outline.summary}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
              <Link
                to={outline.relatedToolPath}
                className="font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                Tool: {outline.relatedToolName}
              </Link>
              <Link
                to={`/blog/${outline.slug}`}
                className="inline-flex items-center gap-1 font-semibold text-[#F1641E] hover:underline"
              >
                <span>View Outline</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>

      <AdSlot slotId={SITE_CONFIG.adsense.slots.preFooter} format="horizontal" className="mt-10" />
    </div>
  );
}
