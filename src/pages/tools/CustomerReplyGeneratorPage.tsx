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

interface ReplyResult {
  reply: string;
  internalTip: string;
}

const REPLY_TONES = [
  'Warm & Empathetic',
  'Calm & Policy-Firm',
  'Quick & Friendly',
  'Apologetic & Solution-First',
];

export function CustomerReplyGeneratorPage() {
  const tool = getToolById('ai-customer-reply-generator')!;
  const [customerMessage, setCustomerMessage] = useState('');
  const [context, setContext] = useState('');
  const [tone, setTone] = useState(REPLY_TONES[0]);

  const { data, loading, error, rateLimited, quota, generate } =
    useAiGenerator<ReplyResult>('customerReply');

  const runGeneration = () => {
    generate({ customerMessage, context, tone });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runGeneration();
  };

  return (
    <ToolPageShell tool={tool}>
      <AiQuotaBar quota={quota} />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="reply-msg"
            className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Customer Message *
          </label>
          <textarea
            id="reply-msg"
            rows={4}
            required
            placeholder="Paste the buyer's message here (please omit private street addresses or full legal names)..."
            value={customerMessage}
            onChange={(e) => setCustomerMessage(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="reply-context"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Order Situation / Your Policy Note
            </label>
            <input
              id="reply-context"
              type="text"
              placeholder="e.g., Tracking shows in transit; offer replacement if lost"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="reply-tone"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Response Tone
            </label>
            <select
              id="reply-tone"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {REPLY_TONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <AiGenerateActions
          loading={loading}
          hasResult={Boolean(data?.reply)}
          rateLimited={rateLimited}
          submitLabel="Draft Polite Reply"
          onRegenerate={runGeneration}
        />
      </form>

      <AiErrorAlert error={error} rateLimited={rateLimited} />
      {loading && <AiLoadingSkeleton rows={2} />}

      {!loading && data?.reply && (
        <div className="mt-6 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Suggested Etsy Message Reply
              </h2>
              <CopyButton text={data.reply} label="Copy Reply" />
            </div>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {data.reply}
            </p>
          </div>

          {data.internalTip && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              <strong className="text-slate-900 dark:text-white">Seller Checklist Tip:</strong>{' '}
              {data.internalTip}
            </div>
          )}
        </div>
      )}

      <AiSellerPolicyNote />
    </ToolPageShell>
  );
}
