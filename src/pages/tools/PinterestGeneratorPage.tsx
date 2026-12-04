import { type FormEvent, useState } from 'react';
import {
  AiErrorAlert,
  AiGenerateActions,
  AiLoadingSkeleton,
  AiQuotaBar,
  AiSellerPolicyNote,
  CopyButton,
} from '../../components/AiToolWidgets';
import { ToolPageShell } from '../../components/ToolPageShell';
import { getToolById } from '../../data/toolsCatalog';
import { useAiGenerator } from '../../hooks/useAiGenerator';

interface PinterestResult {
  pinTitles: string[];
  pinDescriptions: string[];
}

export function PinterestGeneratorPage() {
  const tool = getToolById('pinterest-generator')!;
  const [productTitle, setProductTitle] = useState('');
  const [audience, setAudience] = useState('');
  const [benefits, setBenefits] = useState('');
  const [occasion, setOccasion] = useState('');

  const { data, loading, error, rateLimited, quota, generate } =
    useAiGenerator<PinterestResult>('pinterest');

  const runGeneration = () => {
    generate({ productTitle, audience, benefits, occasion });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runGeneration();
  };

  return (
    <ToolPageShell tool={tool}>
      <AiQuotaBar quota={quota} />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="pin-product"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Etsy Product or Listing Title *
            </label>
            <input
              id="pin-product"
              type="text"
              required
              placeholder="e.g., Minimalist Brass Wall Sconce with Linen Shade"
              value={productTitle}
              onChange={(e) => setProductTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="pin-audience"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Target Pinner / Audience
            </label>
            <input
              id="pin-audience"
              type="text"
              placeholder="e.g., Home renovators, cozy bedroom planners"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="pin-occasion"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Seasonal / Board Theme
            </label>
            <input
              id="pin-occasion"
              type="text"
              placeholder="e.g., Fall home refresh, nursery decor"
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="pin-benefits"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Key Benefits &amp; Aesthetic Details
            </label>
            <input
              id="pin-benefits"
              type="text"
              placeholder="e.g., Warm ambient glow, easy plug-in or hardwire options, solid unlacquered brass"
              value={benefits}
              onChange={(e) => setBenefits(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <AiGenerateActions
          loading={loading}
          hasResult={Boolean(data?.pinTitles?.length)}
          rateLimited={rateLimited}
          submitLabel="Generate Pinterest Pin Copy"
          onRegenerate={runGeneration}
        />
      </form>

      <AiErrorAlert error={error} rateLimited={rateLimited} />
      {loading && <AiLoadingSkeleton rows={4} />}

      {!loading && data && (data.pinTitles.length > 0 || data.pinDescriptions.length > 0) && (
        <div className="mt-6 space-y-6">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              5 Pinterest Pin Titles (&le; 100 chars)
            </h2>
            <div className="mt-3 space-y-2.5">
              {data.pinTitles.map((title, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{title}</p>
                    <p className="font-mono-nums text-[11px] text-slate-500 dark:text-slate-400">
                      {title.length}/100 chars
                    </p>
                  </div>
                  <CopyButton text={title} />
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              3 SEO Pin Descriptions
            </h2>
            <div className="mt-3 space-y-3">
              {data.pinDescriptions.map((desc, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                      Option {idx + 1} ·{' '}
                      <span className="font-mono-nums">{desc.length} chars</span>
                    </span>
                    <CopyButton text={desc} />
                  </div>
                  <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                    {desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <AiSellerPolicyNote />
    </ToolPageShell>
  );
}
