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

interface DescriptionResult {
  hook: string;
  details: string;
  sizing: string;
  shippingAndCare: string;
}

const TONES = [
  'Warm & Artisan',
  'Minimalist & Modern',
  'Boutique & Gift-Ready',
  'Eco-Conscious & Natural',
  'Playful & Upbeat',
];

export function DescriptionGeneratorPage() {
  const tool = getToolById('ai-description-generator')!;
  const [productDetails, setProductDetails] = useState('');
  const [materialsSizing, setMaterialsSizing] = useState('');
  const [shippingCare, setShippingCare] = useState('');
  const [tone, setTone] = useState(TONES[0]);

  const { data, loading, error, rateLimited, quota, generate } =
    useAiGenerator<DescriptionResult>('description');

  const runGeneration = () => {
    generate({ productDetails, materialsSizing, shippingCare, tone });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runGeneration();
  };

  const fullCopyText = data
    ? `${data.hook}\n\nPRODUCT DETAILS\n${data.details}\n\nSIZING & MATERIALS\n${data.sizing}\n\nSHIPPING & CARE\n${data.shippingAndCare}`
    : '';

  return (
    <ToolPageShell tool={tool}>
      <AiQuotaBar quota={quota} />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="desc-details"
            className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Product Overview &amp; Key Selling Points *
          </label>
          <textarea
            id="desc-details"
            rows={3}
            required
            placeholder="e.g., Hand-poured 8oz soy wax candle scented with cedarwood and bergamot in a reusable matte amber glass jar."
            value={productDetails}
            onChange={(e) => setProductDetails(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="desc-sizing"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Materials &amp; Dimensions
            </label>
            <input
              id="desc-sizing"
              type="text"
              placeholder="e.g., 8 oz (226g), 3.5 in tall, cotton wick"
              value={materialsSizing}
              onChange={(e) => setMaterialsSizing(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="desc-tone"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Writing Tone
            </label>
            <select
              id="desc-tone"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="desc-care"
            className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Shipping &amp; Care Notes
          </label>
          <input
            id="desc-care"
            type="text"
            placeholder="e.g., Ships in 2–3 business days; trim wick to 1/4 inch before lighting"
            value={shippingCare}
            onChange={(e) => setShippingCare(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <AiGenerateActions
          loading={loading}
          hasResult={Boolean(data?.hook)}
          rateLimited={rateLimited}
          submitLabel="Generate Structured Description"
          onRegenerate={runGeneration}
        />
      </form>

      <AiErrorAlert error={error} rateLimited={rateLimited} />
      {loading && <AiLoadingSkeleton rows={4} />}

      {!loading && data?.hook && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Structured Listing Description
            </h2>
            <CopyButton text={fullCopyText} label="Copy Full Description" />
          </div>

          <div className="space-y-3">
            {[
              { label: '01. Opening Hook', content: data.hook },
              { label: '02. Product Details', content: data.details },
              { label: '03. Sizing & Materials', content: data.sizing },
              { label: '04. Shipping & Care', content: data.shippingAndCare },
            ].map((block) => (
              <div
                key={block.label}
                className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold tracking-wide text-slate-700 dark:text-slate-300">
                    {block.label}
                  </h3>
                  <CopyButton text={block.content} />
                </div>
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                  {block.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <AiSellerPolicyNote />
    </ToolPageShell>
  );
}
