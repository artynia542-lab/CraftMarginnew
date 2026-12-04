import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calculator,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Hash,
  MessageSquare,
  Pin,
  Sparkles,
  Store,
  Tag,
} from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { FAQAccordion } from '../components/FAQAccordion';
import { Reveal } from '../components/Reveal';
import { StudioIllustration } from '../components/StudioIllustration';
import {
  calculateEtsyFees,
  ETSY_FEE_METADATA,
  formatCurrency,
  REGION_FEE_PROFILES,
  type CurrencyCode,
  type OffsiteAdsTier,
} from '../config/etsyFeesConfig';
import { SITE_CONFIG } from '../config/siteConfig';
import { TOOLS_CATALOG } from '../data/toolsCatalog';
import { usePageSEO, type FAQSchemaItem } from '../hooks/usePageSEO';

const TOOL_ICONS: Record<string, typeof Calculator> = {
  'fee-calculator': Calculator,
  'price-calculator': Tag,
  'profit-calculator': FileSpreadsheet,
  'ai-title-generator': Sparkles,
  'ai-tags-generator': Hash,
  'ai-description-generator': FileText,
  'ai-shop-name-generator': Store,
  'ai-customer-reply-generator': MessageSquare,
  'pinterest-generator': Pin,
};

const HOME_FAQS: FAQSchemaItem[] = [
  {
    question: 'Are all calculators and AI listing tools free to use?',
    answer:
      'Yes. All fee, pricing, and CSV profit calculators are unlimited and free. AI listing generators include 5 free daily generations per visitor to cover server API costs cleanly.',
  },
  {
    question: 'How often are Etsy fee rates updated?',
    answer:
      'All fee percentages and fixed amounts are stored in a single transparent configuration file with a "Rates last updated" label on every calculator page and a direct link to Etsy’s official Fees & Payments Policy.',
  },
  {
    question: 'Is CraftMargin affiliated with Etsy?',
    answer:
      'No. CraftMargin is an independent toolkit created to help marketplace sellers calculate margins and draft listing copy. "Etsy" is a trademark of Etsy, Inc.',
  },
  {
    question: 'Does the AI Tags Generator really enforce the 20-character Etsy limit?',
    answer:
      'Yes. In addition to prompt instructions, our backend parses, cleans, deduplicates, and strictly enforces that every response returns exactly 13 tags with 20 characters or fewer.',
  },
];

export function HomePage() {
  usePageSEO({
    title: `${SITE_CONFIG.siteName} — Free Etsy Fee Calculators & AI Seller Toolkit`,
    description:
      'Calculate Etsy fees, reverse-price for target profit margins, export multi-SKU CSV sheets, and generate SEO titles, 13 tags, descriptions, and customer replies.',
    path: '/',
    isTool: true,
    faqs: HOME_FAQS,
    breadcrumbs: [{ name: 'Home', path: '/' }],
  });

  // Live Hero Mini Calculator State
  const [heroCurrency, setHeroCurrency] = useState<CurrencyCode>('USD');
  const [heroPrice, setHeroPrice] = useState<string>('42');
  const [heroCost, setHeroCost] = useState<string>('14');
  const [heroOffsite, setHeroOffsite] = useState<OffsiteAdsTier>('off');

  const heroResult = useMemo(
    () =>
      calculateEtsyFees({
        itemPrice: Number(heroPrice) || 0,
        shippingCharged: 5,
        shippingCost: 4.5,
        itemCost: Number(heroCost) || 0,
        quantity: 1,
        offsiteAds: heroOffsite,
        currency: heroCurrency,
        includeRegulatoryFee: REGION_FEE_PROFILES[heroCurrency].defaultRegulatoryRate > 0,
      }),
    [heroPrice, heroCost, heroOffsite, heroCurrency]
  );

  const calculators = TOOLS_CATALOG.filter((t) => t.category === 'calculator');
  const aiTools = TOOLS_CATALOG.filter((t) => t.category === 'ai');
  const symbol = REGION_FEE_PROFILES[heroCurrency].symbol;

  return (
    <div>
      {/* Hero Section with Live Mini Calculator Demo */}
      <section className="border-b border-slate-200/80 bg-gradient-to-b from-white to-[#FAF9F6] dark:border-slate-800/80 dark:from-[#0F172A] dark:to-[#0B1120]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:py-16">
          <div className="flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-wide text-[#F1641E]">
              Free Seller Toolkit · US, UK, Canada &amp; Europe
            </p>
            <h1
              className="text-balance mt-3 font-display font-bold tracking-tight text-slate-950 dark:text-white"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', lineHeight: 1.08 }}
            >
              Price every Etsy listing with real margin clarity.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              Calculate exact platform and Offsite Ads fees before you list, work backwards from
              your target profit, and draft SEO-ready titles, 13 tags, and buyer replies in seconds.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/tools/etsy-fee-calculator"
                className="btn-shimmer inline-flex items-center gap-2 rounded-xl bg-[#F1641E] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#d95615] whitespace-nowrap"
              >
                <span>Open Full Fee Calculator</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/tools/ai-tags-generator"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
              >
                <span>Try 13-Tag AI Generator</span>
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span>Rates last updated: {ETSY_FEE_METADATA.ratesLastUpdated}</span>
              <span aria-hidden="true">·</span>
              <a
                href={ETSY_FEE_METADATA.officialFeesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-slate-900 hover:underline dark:hover:text-white"
              >
                <span>Etsy Official Fee Policy</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {/* Live Mini Calculator Widget */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm backdrop-blur-md sm:p-6 dark:border-slate-800 dark:bg-slate-900/85">
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Quick Order Profit Preview
                </h2>
                <select
                  aria-label="Preview currency"
                  value={heroCurrency}
                  onChange={(e) => setHeroCurrency(e.target.value as CurrencyCode)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                >
                  {Object.values(REGION_FEE_PROFILES).map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.code}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="hero-price"
                    className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
                  >
                    Item Price ({symbol})
                  </label>
                  <input
                    id="hero-price"
                    type="number"
                    min="0"
                    step="1"
                    value={heroPrice}
                    onChange={(e) => setHeroPrice(e.target.value)}
                    className="font-mono-nums w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="hero-cost"
                    className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
                  >
                    Material Cost ({symbol})
                  </label>
                  <input
                    id="hero-cost"
                    type="number"
                    min="0"
                    step="1"
                    value={heroCost}
                    onChange={(e) => setHeroCost(e.target.value)}
                    className="font-mono-nums w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>

              <div className="mt-3">
                <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Offsite Ads Test
                </span>
                <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-950">
                  {(
                    [
                      { id: 'off', label: 'Off (0%)' },
                      { id: 'discounted_12', label: '12% Tier' },
                      { id: 'standard_15', label: '15% Tier' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setHeroOffsite(opt.id)}
                      className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        heroOffsite === opt.id
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-[#0F172A] p-4 text-white dark:bg-slate-950 dark:ring-1 dark:ring-slate-800">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-slate-300">Estimated Net Profit</span>
                <span className="text-2xl font-bold text-emerald-400">
                  <AnimatedNumber value={heroResult.netProfit} prefix={symbol} />
                </span>
              </div>
              <div className="mt-2.5 flex items-center justify-between border-t border-slate-800 pt-2.5 text-xs text-slate-300">
                <span>
                  Etsy Fees:{' '}
                  <strong className="font-mono-nums text-[#FB7138]">
                    {formatCurrency(heroResult.totalEtsyFees, heroCurrency)}
                  </strong>
                </span>
                <span>
                  Margin:{' '}
                  <strong className="font-mono-nums text-white">
                    {heroResult.profitMarginPct.toFixed(1)}%
                  </strong>
                </span>
              </div>
              <p className="mt-2 text-[11px] text-slate-400">
                Demo assumes {formatCurrency(5, heroCurrency)} shipping charged &amp;{' '}
                {formatCurrency(4.5, heroCurrency)} postage cost.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* AdSlot 1: Under Hero */}
        <AdSlot slotId={SITE_CONFIG.adsense.slots.underHero} format="horizontal" />

        {/* Section 1: Pricing & Profit Calculators */}
        <Reveal>
          <section className="py-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
                  01. Pricing &amp; Profit Calculators
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                  Built on a single editable rate file so fees stay transparent and verifiable.
                </p>
              </div>
              <Link
                to="/tools/etsy-profit-calculator"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F1641E] hover:underline"
              >
                <span>Open Multi-Item CSV Planner</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
              {calculators.map((tool) => {
                const Icon = TOOL_ICONS[tool.id] || Calculator;
                return (
                  <Link
                    key={tool.id}
                    to={tool.path}
                    className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-transform duration-150 hover:-translate-y-0.5 hover:border-[#F1641E]/50 dark:border-slate-800 dark:bg-slate-900/75"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{tool.categoryLabel}</span>
                        <Icon className="h-4 w-4 text-[#F1641E]" />
                      </div>
                      <h3 className="mt-3 font-display text-xl font-bold text-slate-950 group-hover:text-[#F1641E] dark:text-white">
                        {tool.name}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {tool.tagline}
                      </p>
                    </div>
                    <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 group-hover:text-[#F1641E] dark:text-slate-200">
                      <span>Launch Calculator</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </Reveal>

        {/* Section 2: AI Listing & Growth Studio */}
        <Reveal>
          <section className="py-8">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
                02. AI Listing, Brand &amp; Pinterest Studio
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                Powered by Google Gemini (free tier) via secure server-side endpoints with 5 free
                daily generations per visitor.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {aiTools.map((tool) => {
                const Icon = TOOL_ICONS[tool.id] || Sparkles;
                return (
                  <Link
                    key={tool.id}
                    to={tool.path}
                    className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-transform duration-150 hover:-translate-y-0.5 hover:border-[#F1641E]/50 dark:border-slate-800 dark:bg-slate-900/75"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{tool.categoryLabel}</span>
                        <Icon className="h-4 w-4 text-[#F1641E]" />
                      </div>
                      <h3 className="mt-3 font-display text-lg font-bold text-slate-950 group-hover:text-[#F1641E] dark:text-white">
                        {tool.name}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {tool.tagline}
                      </p>
                    </div>
                    <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 group-hover:text-[#F1641E] dark:text-slate-200">
                      <span>Open Generator</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </Reveal>

        {/* Original Vector Illustration + Methodology Callout */}
        <Reveal>
          <section className="my-6 grid grid-cols-1 items-center gap-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:grid-cols-2 dark:border-slate-800 dark:bg-slate-900/75">
            <div>
              <p className="text-xs font-semibold text-[#F1641E]">
                Auditable Formulas · No Hidden Assumptions
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                Built for US, UK, Canadian, European &amp; Australian Shops
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Regional Etsy Payments percentages, fixed per-order fees, Offsite Ads tiers, and
                Regulatory Operating Fees live in a single editable config file—paired with five
                structured{' '}
                <Link to="/blog" className="font-semibold text-[#F1641E] hover:underline">
                  starter editorial outlines
                </Link>{' '}
                to help you build out seller guides before applying for monetization.
              </p>
            </div>
            <StudioIllustration className="max-w-md justify-self-center" />
          </section>
        </Reveal>

        {/* Section 3: Testimonials Placeholder (Clearly Marked — Never Fake Reviews) */}
        <Reveal>
          <section className="my-8 rounded-2xl border border-dashed border-slate-300 bg-white/70 p-6 sm:p-8 dark:border-slate-700 dark:bg-slate-900/40">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Testimonials Placeholder — Replace With Verified Shop Owner Feedback
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
                  How Sellers Use {SITE_CONFIG.siteName}
                </h2>
              </div>
              <Link
                to="/contact"
                className="text-xs font-semibold text-[#F1641E] hover:underline"
              >
                Submit Real Seller Feedback
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                {
                  slot: 'Placeholder Slot 1 — Ceramic / Home Goods Shop',
                  prompt:
                    'Reserved for an authentic seller quote describing how reverse pricing uncovered hidden shipping and Offsite Ads margin loss.',
                },
                {
                  slot: 'Placeholder Slot 2 — Jewelry / Personalized Gift Shop',
                  prompt:
                    'Reserved for a verified quote from a shop owner using the 13-Tag Generator and Structured Description workflow.',
                },
                {
                  slot: 'Placeholder Slot 3 — Printables / Digital Goods Seller',
                  prompt:
                    'Reserved for an authentic seller story covering multi-SKU CSV planning and Pinterest Pin traffic copy.',
                },
              ].map((item) => (
                <div
                  key={item.slot}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400"
                >
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{item.slot}</p>
                  <p className="mt-2">{item.prompt}</p>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* Home FAQ Accordion */}
        <FAQAccordion items={HOME_FAQS} />

        {/* Pre-Footer AdSlot */}
        <AdSlot
          slotId={SITE_CONFIG.adsense.slots.preFooter}
          format="horizontal"
          className="mt-10"
        />
      </div>
    </div>
  );
}
