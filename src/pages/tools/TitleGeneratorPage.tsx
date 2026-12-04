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

interface TitleResult {
  titles: Array<{
    title: string;
    charCount: number;
    focusAngle: string;
  }>;
}

export function TitleGeneratorPage() {
  const tool = getToolById('ai-title-generator')!;
  const [productType, setProductType] = useState('');
  const [material, setMaterial] = useState('');
  const [style, setStyle] = useState('');
  const [audience, setAudience] = useState('');
  const [occasion, setOccasion] = useState('');

  const { data, loading, error, rateLimited, quota, generate } =
    useAiGenerator<TitleResult>('title');

  const runGeneration = () => {
    generate({ productType, material, style, audience, occasion });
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
              htmlFor="title-product"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Product Type *
            </label>
            <input
              id="title-product"
              type="text"
              required
              placeholder="e.g., Hand-thrown matcha whisk bowl with pouring spout"
              value={productType}
              onChange={(e) => setProductType(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="title-material"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Primary Material
            </label>
            <input
              id="title-material"
              type="text"
              placeholder="e.g., Speckled stoneware ceramic"
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="title-style"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Style / Aesthetic
            </label>
            <input
              id="title-style"
              type="text"
              placeholder="e.g., Japanese minimalist wabi-sabi"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="title-audience"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Target Audience
            </label>
            <input
              id="title-audience"
              type="text"
              placeholder="e.g., Tea enthusiasts, home baristas"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="title-occasion"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Occasion
            </label>
            <input
              id="title-occasion"
              type="text"
              placeholder="e.g., Housewarming gift, Mother's Day"
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <AiGenerateActions
          loading={loading}
          hasResult={Boolean(data?.titles?.length)}
          rateLimited={rateLimited}
          submitLabel="Generate 5 SEO Titles"
          onRegenerate={runGeneration}
        />
      </form>

      <AiErrorAlert error={error} rateLimited={rateLimited} />
      {loading && <AiLoadingSkeleton rows={5} />}

      {!loading && data?.titles && data.titles.length > 0 && (
        <div className="mt-6 space-y-3">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            5 Recommended Etsy Titles
          </h2>
          {data.titles.map((item, idx) => (
            <div
              key={idx}
              className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-950/60"
            >
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-semibold leading-snug text-slate-900 dark:text-white">
                  {item.title}
                </p>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{item.focusAngle}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-mono-nums font-medium ${
                      item.charCount <= 140
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-600'
                    }`}
                  >
                    {item.charCount}/140 chars
                  </span>
                </div>
              </div>
              <CopyButton text={item.title} />
            </div>
          ))}
        </div>
      )}

      <AiSellerPolicyNote />
    </ToolPageShell>
  );
}
