import { GoogleGenAI } from '@google/genai';

/**
 * Single AI Provider Wrapper (lib/ai.ts)
 * ---------------------------------------------------------------------------
 * All AI tool requests route through this module so the underlying model or
 * provider configuration stays isolated in one file.
 *
 * Provider: Google Gemini API (@google/genai) — Free-Tier First
 * Env variables:
 *   - GEMINI_API_KEY (from Google AI Studio: https://aistudio.google.com/)
 *   - GEMINI_MODEL (optional override; defaults to free-tier 'gemini-2.5-flash')
 */

export const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';
const FREE_TIER_FALLBACK_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-4-hydrogen',
] as const;

export class AiProviderError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 502, code = 'AI_PROVIDER_ERROR') {
    super(message);
    this.name = 'AiProviderError';
    this.status = status;
    this.code = code;
  }
}

function getApiKey(): string {
  const key = process.env.GEMINI_API_KEY?.trim() || '';
  if (
    !key ||
    key === 'MY_GEMINI_API_KEY' ||
    key === 'your_api_key_here' ||
    key === 'YOUR_GEMINI_API_KEY'
  ) {
    return '';
  }
  return key;
}

export function isAiConfigured(): boolean {
  return getApiKey().length > 0;
}

export function getActiveModel(): string {
  const configured = process.env.GEMINI_MODEL?.trim();
  return configured || DEFAULT_GEMINI_MODEL;
}

let cachedWorkingModel: string | null = null;

function getModelCandidates(): string[] {
  const ordered: string[] = [];
  const configured = process.env.GEMINI_MODEL?.trim();
  if (configured) ordered.push(configured);
  if (cachedWorkingModel && !ordered.includes(cachedWorkingModel)) {
    ordered.unshift(cachedWorkingModel);
  }
  for (const m of FREE_TIER_FALLBACK_MODELS) {
    if (!ordered.includes(m)) ordered.push(m);
  }
  return ordered;
}

function scrubSecrets(text: string): string {
  return text.replace(/AIza[0-9A-Za-z_-]{20,}/g, '[REDACTED_API_KEY]');
}

function isUpstreamRateLimitOrBusy(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const record = err as Record<string, unknown>;
  const status = Number(record.status ?? record.code ?? 0);
  const message = String(record.message ?? '').toLowerCase();

  return (
    status === 429 ||
    status === 503 ||
    message.includes('429') ||
    message.includes('resource_exhausted') ||
    message.includes('rate limit') ||
    message.includes('too many requests') ||
    message.includes('quota') ||
    message.includes('unavailable') ||
    message.includes('overloaded')
  );
}

function isModelNotFound(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const record = err as Record<string, unknown>;
  const status = Number(record.status ?? 0);
  const message = String(record.message ?? '').toLowerCase();
  return (
    status === 404 ||
    message.includes('not_found') ||
    message.includes('is not found for api version') ||
    message.includes('not supported for generatecontent')
  );
}

function isAuthOrKeyError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const record = err as Record<string, unknown>;
  const status = Number(record.status ?? 0);
  const message = String(record.message ?? '').toLowerCase();
  return (
    status === 401 ||
    status === 403 ||
    message.includes('permission_denied') ||
    message.includes('api_key_invalid') ||
    message.includes('api key not valid') ||
    message.includes('unauthenticated')
  );
}

function extractJsonObject(rawText: string): Record<string, unknown> {
  const trimmed = rawText.trim();
  const withoutFences = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(withoutFences) as Record<string, unknown>;
  } catch {
    const start = withoutFences.indexOf('{');
    const end = withoutFences.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(withoutFences.slice(start, end + 1)) as Record<string, unknown>;
    }
    throw new AiProviderError(
      'Unable to parse structured output from Gemini. Please try again.',
      502,
      'AI_PARSE_ERROR'
    );
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface GenerateJsonParams {
  system: string;
  user: string;
  maxTokens?: number;
}

export async function generateAiJson(
  params: GenerateJsonParams
): Promise<Record<string, unknown>> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new AiProviderError(
      'Gemini API configuration is missing. Create a free API key in Google AI Studio (https://aistudio.google.com/) and add GEMINI_API_KEY in Vercel Environment Variables (or your .env file).',
      503,
      'AI_NOT_CONFIGURED'
    );
  }

  const isHostedSandbox =
    Boolean(process.env.APP_URL) &&
    process.env.APP_URL !== 'MY_APP_URL' &&
    process.env.VERCEL !== '1';

  const ai = new GoogleGenAI(
    isHostedSandbox
      ? { apiKey, httpOptions: { headers: { 'User-Agent': 'aistudio-build' } } }
      : { apiKey }
  );

  const candidates = getModelCandidates();
  let candidateIdx = 0;
  let lastError: unknown;
  let rateLimitRetries = 0;
  const maxRateLimitRetries = 2;

  while (candidateIdx < candidates.length) {
    const activeModel = candidates[candidateIdx];
    try {
      const response = await ai.models.generateContent({
        model: activeModel,
        contents: params.user,
        config: {
          systemInstruction: params.system,
          responseMimeType: 'application/json',
        },
      });

      const rawText = response.text ?? '';
      if (!rawText.trim()) {
        const finishReason = response.candidates?.[0]?.finishReason;
        console.warn('Gemini empty response:', { model: activeModel, finishReason });
        throw new AiProviderError(
          'Gemini returned an empty response. Please try adjusting your product wording and try again.',
          502,
          'AI_EMPTY_RESPONSE'
        );
      }

      cachedWorkingModel = activeModel;
      return extractJsonObject(rawText);
    } catch (err) {
      lastError = err;
      if (err instanceof AiProviderError) {
        throw err;
      }

      const rec = (err && typeof err === 'object' ? err : {}) as Record<string, unknown>;
      const status = Number(rec.status ?? 0);
      const rawMsg = err instanceof Error ? err.message : String(err);
      const safeMsg = scrubSecrets(rawMsg);

      console.error('Gemini request error:', {
        model: activeModel,
        status: status || 'unknown',
        message: safeMsg,
      });

      if (isAuthOrKeyError(err)) {
        throw new AiProviderError(
          'Unable to authenticate with Google Gemini. Verify your GEMINI_API_KEY in Vercel Environment Variables and check for key restrictions.',
          403,
          'AI_AUTH_ERROR'
        );
      }

      if (isModelNotFound(err) && candidateIdx + 1 < candidates.length) {
        const nextModel = candidates[candidateIdx + 1];
        console.warn(
          `Free-tier Gemini model "${activeModel}" unavailable (404); trying "${nextModel}".`
        );
        candidateIdx++;
        continue;
      }

      if (isUpstreamRateLimitOrBusy(err) && rateLimitRetries < maxRateLimitRetries) {
        rateLimitRetries++;
        await sleep(900 * rateLimitRetries);
        continue;
      }

      break;
    }
  }

  if (isUpstreamRateLimitOrBusy(lastError)) {
    throw new AiProviderError(
      'Our free Gemini AI tier is currently busy. Please try again in a minute.',
      429,
      'UPSTREAM_RATE_LIMIT'
    );
  }

  const record = (lastError && typeof lastError === 'object' ? lastError : {}) as Record<string, unknown>;
  const status = Number(record.status ?? 0);
  const activeModel = candidates[Math.min(candidateIdx, candidates.length - 1)];

  if (isModelNotFound(lastError)) {
    throw new AiProviderError(
      `Configured Gemini model "${activeModel}" was not found for this API key. Set GEMINI_MODEL to gemini-2.5-flash in your environment variables.`,
      404,
      'AI_MODEL_NOT_FOUND'
    );
  }

  throw new AiProviderError(
    `Unable to reach Google Gemini right now (${status || 'upstream error'}). Please try again in a minute.`,
    502,
    'AI_UPSTREAM_ERROR'
  );
}
