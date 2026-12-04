import { useState } from 'react';
import { AlertCircle, Check, Copy, Info, RefreshCw, Sparkles } from 'lucide-react';
import type { AiQuota } from '../hooks/useAiGenerator';

export function CopyButton({
  text,
  label = 'Copy',
  className = '',
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked fallback
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${className}`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

export function AiQuotaBar({ quota }: { quota: AiQuota }) {
  return (
    <div className="mb-5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
          <Sparkles className="h-3.5 w-3.5 text-[#F1641E]" />
          <span>
            Free AI allowance:{' '}
            <strong className="font-mono-nums font-semibold text-slate-900 dark:text-white">
              {quota.remaining} of {quota.limit}
            </strong>{' '}
            generations remaining today
          </span>
        </div>
      </div>

      {quota.aiConfigured === false && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-amber-300/80 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/35 dark:text-amber-200"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
          <p>
            <strong>Gemini Setup Needed:</strong> Server-side AI configuration is not active yet.
            Generate a free Gemini API key in{' '}
            <a
              href="https://aistudio.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline underline-offset-2"
            >
              Google AI Studio
            </a>{' '}
            and set it in <strong>Settings &gt; Secrets</strong> or your server environment to
            activate live AI generation.
          </p>
        </div>
      )}
    </div>
  );
}

export function AiGenerateActions({
  loading,
  hasResult,
  rateLimited,
  submitLabel,
  onRegenerate,
}: {
  loading: boolean;
  hasResult: boolean;
  rateLimited: boolean;
  submitLabel: string;
  onRegenerate: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 pt-1">
      <button
        type="submit"
        disabled={loading || rateLimited}
        className="btn-shimmer inline-flex items-center gap-2 rounded-xl bg-[#F1641E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#d95615] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
      >
        <Sparkles className="h-4 w-4" />
        <span>{loading ? 'Generating with Gemini...' : submitLabel}</span>
      </button>

      {hasResult && !loading && (
        <button
          type="button"
          onClick={onRegenerate}
          disabled={rateLimited}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 disabled:opacity-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Regenerate</span>
        </button>
      )}
    </div>
  );
}

export function AiLoadingSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-label="Generating suggestions" className="mt-6 space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60"
        >
          <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-2 h-3 w-1/3 rounded bg-slate-200/70 dark:bg-slate-800/70" />
        </div>
      ))}
    </div>
  );
}

export function AiErrorAlert({
  error,
  rateLimited,
}: {
  error: string | null;
  rateLimited: boolean;
}) {
  if (!error) return null;
  return (
    <div
      role="alert"
      className={`mt-5 flex items-start gap-3 rounded-xl border p-4 text-sm ${
        rateLimited
          ? 'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200'
          : 'border-red-300 bg-red-50 text-red-900 dark:border-red-800/70 dark:bg-red-950/40 dark:text-red-200'
      }`}
    >
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
      <div>
        <p className="font-semibold">
          {rateLimited ? 'Daily Free Generation Limit Reached' : 'Generation Notice'}
        </p>
        <p className="mt-1 leading-relaxed">{error}</p>
      </div>
    </div>
  );
}

export function AiSellerPolicyNote() {
  return (
    <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
      <p>
        <strong>Seller Review Note:</strong> AI-generated copy is a starting draft. Always verify
        materials, sizing, and claims for accuracy, avoid third-party trademarks, and confirm your
        listing complies with Etsy&rsquo;s current Seller Policy before publishing.
      </p>
    </div>
  );
}
