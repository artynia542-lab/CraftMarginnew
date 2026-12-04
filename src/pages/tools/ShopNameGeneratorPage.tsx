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

interface ShopNameResult {
  names: Array<{
    name: string;
    tagline: string;
  }>;
}

const VIBES = [
  'Modern & Minimalist',
  'Warm & Artisan Craft',
  'Vintage & Heritage',
  'Botanical & Earthy',
  'Bold & Playful',
  'Boutique Luxury',
];

export function ShopNameGeneratorPage() {
  const tool = getToolById('ai-shop-name-generator')!;
  const [niche, setNiche] = useState('');
  const [vibe, setVibe] = useState(VIBES[0]);
  const [keywords, setKeywords] = useState('');

  const { data, loading, error, rateLimited, quota, generate } =
    useAiGenerator<ShopNameResult>('shopName');

  const runGeneration = () => {
    generate({ niche, vibe, keywords });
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
              htmlFor="shop-niche"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Shop Niche / Products You Sell *
            </label>
            <input
              id="shop-niche"
              type="text"
              required
              placeholder="e.g., Hand-dyed linen table runners, napkins, and kitchen textiles"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="shop-vibe"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Brand Vibe
            </label>
            <select
              id="shop-vibe"
              value={vibe}
              onChange={(e) => setVibe(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {VIBES.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="shop-keywords"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Optional Words or Themes
            </label>
            <input
              id="shop-keywords"
              type="text"
              placeholder="e.g., loom, hearth, cedar, studio"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <AiGenerateActions
          loading={loading}
          hasResult={Boolean(data?.names?.length)}
          rateLimited={rateLimited}
          submitLabel="Generate 15 Shop Names"
          onRegenerate={runGeneration}
        />
      </form>

      <AiErrorAlert error={error} rateLimited={rateLimited} />
      {loading && <AiLoadingSkeleton rows={5} />}

      {!loading && data?.names && data.names.length > 0 && (
        <div className="mt-6 space-y-3">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            {data.names.length} Shop Name Ideas &amp; Taglines
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {data.names.map((item, idx) => (
              <div
                key={`${item.name}-${idx}`}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      {item.name}
                    </p>
                    <span className="font-mono-nums text-[11px] text-slate-400">
                      {item.name.length}/20
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.tagline}
                  </p>
                </div>
                <CopyButton text={item.name} />
              </div>
            ))}
          </div>
        </div>
      )}

      <AiSellerPolicyNote />
    </ToolPageShell>
  );
}
