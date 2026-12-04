import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, ExternalLink } from 'lucide-react';
import { ETSY_FEE_METADATA } from '../config/etsyFeesConfig';
import { SITE_CONFIG } from '../config/siteConfig';
import { getToolById, type ToolMeta } from '../data/toolsCatalog';
import { TOOL_GUIDES } from '../data/toolGuides';
import { usePageSEO } from '../hooks/usePageSEO';
import { AdSlot } from './AdSlot';
import { FAQAccordion } from './FAQAccordion';
import { Reveal } from './Reveal';

interface ToolPageShellProps {
  tool: ToolMeta;
  showRateBanner?: boolean;
  children: React.ReactNode;
}

export function ToolPageShell({
  tool,
  showRateBanner = false,
  children,
}: ToolPageShellProps) {
  const guide = TOOL_GUIDES[tool.id];

  usePageSEO({
    title: tool.seoTitle,
    description: tool.seoDescription,
    path: tool.path,
    isTool: true,
    appCategory: tool.category === 'calculator' ? 'FinanceApplication' : 'BusinessApplication',
    faqs: guide?.faqs,
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: tool.name, path: tool.path },
    ],
  });

  const relatedTools = tool.relatedIds
    .map((id) => getToolById(id))
    .filter((t): t is ToolMeta => Boolean(t));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <Link to="/" className="hover:text-slate-900 dark:hover:text-white">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{tool.categoryLabel}</span>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-slate-900 dark:text-slate-200">{tool.name}</span>
      </nav>

      {/* Page Heading */}
      <header className="mb-8 max-w-3xl">
        <h1 className="text-balance font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
          {tool.name}
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {tool.tagline}
        </p>

        {showRateBanner && (
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Rates last updated:{' '}
              <strong className="font-semibold text-slate-800 dark:text-slate-200">
                {ETSY_FEE_METADATA.ratesLastUpdated}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <a
              href={ETSY_FEE_METADATA.officialFeesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#F1641E] hover:underline"
            >
              <span>Verify official Etsy fee policy</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}
      </header>

      {/* Main Content + Desktop Sidebar Layout */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0">
          {/* Interactive Tool UI */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7 dark:border-slate-800 dark:bg-slate-900/75">
            {children}
          </div>

          {/* AdSlot between Tool Output and Guide */}
          <AdSlot
            slotId={SITE_CONFIG.adsense.slots.midToolGuide}
            format="horizontal"
            label="Advertisement"
          />

          {/* Original 450–600 Word Practical Seller Guide */}
          {guide && (
            <Reveal>
              <article className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900/60">
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {guide.title}
                </h2>
                <div className="mt-5 space-y-6 text-[15px] leading-7 text-slate-600 dark:text-slate-300">
                  {guide.sections.map((section) => (
                    <section key={section.heading}>
                      <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                        {section.heading}
                      </h3>
                      {section.paragraphs.map((paragraph, pIdx) => (
                        <p key={pIdx} className="mt-2">
                          {paragraph}
                        </p>
                      ))}
                    </section>
                  ))}
                </div>
              </article>
            </Reveal>
          )}

          {/* Tool-specific FAQ */}
          {guide && guide.faqs.length > 0 && <FAQAccordion items={guide.faqs} />}
        </div>

        {/* Desktop Sidebar: AdSlot + Related Tools */}
        <aside className="space-y-6 lg:sticky lg:top-24">
          <div className="hidden lg:block">
            <AdSlot
              slotId={SITE_CONFIG.adsense.slots.desktopSidebar}
              format="sidebar"
              label="Advertisement"
              className="my-0!"
            />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/75">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Next Recommended Tools
            </h2>
            <ul className="mt-3 space-y-2.5">
              {relatedTools.map((rel) => (
                <li key={rel.id}>
                  <Link
                    to={rel.path}
                    className="group flex items-start justify-between gap-2 rounded-xl border border-slate-200/80 p-3 transition-colors hover:border-[#F1641E]/50 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900 group-hover:text-[#F1641E] dark:text-white">
                        {rel.shortName}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {rel.categoryLabel}
                      </p>
                    </div>
                    <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#F1641E]" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* Pre-Footer AdSlot */}
      <AdSlot
        slotId={SITE_CONFIG.adsense.slots.preFooter}
        format="horizontal"
        label="Advertisement"
        className="mt-12"
      />
    </div>
  );
}
