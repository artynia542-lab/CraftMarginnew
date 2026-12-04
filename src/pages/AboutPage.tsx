import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import { StudioIllustration } from '../components/StudioIllustration';
import { ADSENSE_CONFIG } from '../config/adsenseConfig';
import { ETSY_FEE_METADATA } from '../config/etsyFeesConfig';
import { SITE_CONFIG } from '../config/siteConfig';
import { usePageSEO } from '../hooks/usePageSEO';

export function AboutPage() {
  usePageSEO({
    title: `About ${SITE_CONFIG.siteName} — Independent Etsy Seller Toolkit`,
    description: `Learn how ${SITE_CONFIG.siteName} builds transparent fee calculators, reverse-pricing math, and practical AI listing tools for independent Etsy sellers.`,
    path: '/about',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
    ],
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-[1.2fr_0.8fr]">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
            About {SITE_CONFIG.siteName}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {SITE_CONFIG.siteName} is a free, independent web toolkit designed to help handmade
            makers, vintage curators, and digital product creators price accurately and save hours
            on listing workflows.
          </p>
        </div>
        <StudioIllustration className="max-w-xs justify-self-center" />
      </div>

      <div className="mt-8 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 text-[15px] leading-7 text-slate-600 sm:p-8 dark:border-slate-800 dark:bg-slate-900/75 dark:text-slate-300">
        <section>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Why We Built Transparent Margin Math
          </h2>
          <p className="mt-2">
            Marketplace fees stack on top of item prices, shipping charges, regional payment
            processing, and optional Offsite Ads attribution. Many new shop owners price items using
            simple markup rules only to discover weeks later that postage and stacked percentages
            consumed their margin. Every calculator on {SITE_CONFIG.siteName} runs on a single,
            auditable rate configuration updated periodically against{' '}
            <a
              href={ETSY_FEE_METADATA.officialFeesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#F1641E] hover:underline"
            >
              <span>Etsy&rsquo;s official Fees &amp; Payments Policy</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            How Our AI Tools Work Responsibly
          </h2>
          <p className="mt-2">
            Our AI generators help sellers overcome blank-page fatigue when writing Etsy titles,
            20-character tags, structured descriptions, shop names, customer replies, and Pinterest
            Pin copy. Inputs are validated, moderated for safety, and routed through secure server
            endpoints without exposing credentials or storing your catalog data permanently.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Independence &amp; How This Site Stays Free
          </h2>
          <p className="mt-2">
            {SITE_CONFIG.siteName} is not affiliated with, sponsored by, or endorsed by Etsy, Inc.
            To keep calculators and daily AI credits free for independent sellers in the US, UK,
            Canada, Europe, and Australia, this site is structured to display non-intrusive
            advertising (such as Google AdSense) subject to your cookie consent choices.
          </p>
        </section>

        <div className="pt-2">
          <Link
            to="/contact"
            className="inline-flex items-center rounded-xl bg-[#F1641E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#d95615]"
          >
            Contact Our Team
          </Link>
        </div>
      </div>

      <AdSlot slotId={ADSENSE_CONFIG.slots.preFooter} format="horizontal" className="mt-10" />
    </div>
  );
}
