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

interface TagsResult {
  tags: string[];
}

export function TagsGeneratorPage() {
  const tool = getToolById('ai-tags-generator')!;
  const [productType, setProductType] = useState('');
  const [keywords, setKeywords] = useState('');
  const [style, setStyle] = useState('');
  const [audience, setAudience] = useState('');

  const { data, loading, error, rateLimited, quota, generate } =
    useAiGenerator<TagsResult>('tags');

  const runGeneration = () => {
    generate({ productType, keywords, style, audience });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runGeneration();
  };

  const tagsList = data?.tags || [];
  const copyAllValue = tagsList.join(', ');

  return (
    <ToolPageShell tool={tool}>
      <AiQuotaBar quota={quota} />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="tags-product"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Product Type *
            </label>
            <input
              id="tags-product"
              type="text"
              required
              placeholder="e.g., Engraved walnut cutting board"
              value={productType}
              onChange={(e) => setProductType(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="tags-keywords"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Core Features / Keywords
            </label>
            <input
              id="tags-keywords"
              type="text"
              placeholder="e.g., personalized, juice groove, charcuterie"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="tags-style"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Style / Aesthetic
            </label>
            <input
              id="tags-style"
              type="text"
              placeholder="e.g., Rustic farmhouse, modern kitchen"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="tags-audience"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Target Buyer / Occasion
            </label>
            <input
              id="tags-audience"
              type="text"
              placeholder="e.g., Newlyweds, anniversary, home chefs"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <AiGenerateActions
          loading={loading}
          hasResult={tagsList.length > 0}
          rateLimited={rateLimited}
          submitLabel="Generate 13 Etsy Tags"
          onRegenerate={runGeneration}
        />
      </form>

      <AiErrorAlert error={error} rateLimited={rateLimited} />
      {loading && <AiLoadingSkeleton rows={4} />}

      {!loading && tagsList.length > 0 && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {tagsList.length} Etsy Tags (Verified &le; 20 Characters)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Paste the comma-separated list directly into Etsy Shop Manager&rsquo;s tag field.
              </p>
            </div>
            <CopyButton text={copyAllValue} label="Copy All 13 Tags" />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {tagsList.map((tag, index) => (
              <div
                key={`${tag}-${index}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                    {index + 1}. {tag}
                  </p>
                  <p className="font-mono-nums text-[11px] text-emerald-700 dark:text-emerald-400">
                    {tag.length}/20 chars
                  </p>
                </div>
                <CopyButton text={tag} />
              </div>
            ))}
          </div>
        </div>
      )}

      <AiSellerPolicyNote />
    </ToolPageShell>
  );
}
