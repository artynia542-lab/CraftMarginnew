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
  'gemini-2.0-flash',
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

const PLACEHOLDER_KEYS = new Set([
  'MY_GEMINI_API_KEY',
  'your_api_key_here',
  'YOUR_GEMINI_API_KEY',
]);

function cleanKey(raw: string | undefined): string {
  // Strip whitespace and accidental wrapping quotes pasted into Vercel.
  const key = (raw ?? '').trim().replace(/^["']|["']$/g, '').trim();
  return !key || PLACEHOLDER_KEYS.has(key) ? '' : key;
}

/** Primary key first, then optional backup key (GEMINI_API_KEY_BACKUP). */
function getApiKeys(): string[] {
  const keys = [
    cleanKey(process.env.GEMINI_API_KEY),
    cleanKey(process.env.GEMINI_API_KEY_BACKUP),
  ].filter(Boolean);
  return Array.from(new Set(keys));
}

function getApiKey(): string {
  return getApiKeys()[0] ?? '';
}

/** Turns Google's raw 401/403 text into an actionable fix. */
function describeAuthFailure(rawMessage: string): string {
  const m = rawMessage.toLowerCase();
  if (m.includes('referer') || m.includes('referrer')) {
    return 'Your Gemini API key has a "Websites (HTTP referrer)" restriction. Server calls from Vercel send no referrer, so Google rejects them. In Google Cloud Console > APIs & Services > Credentials, open the key and set Application restrictions to "None".';
  }
  if (m.includes('ip address') || m.includes('ip_address')) {
    return 'Your Gemini API key is restricted to specific IP addresses, but Vercel uses changing IPs. In Google Cloud Console > Credentials, set Application restrictions to "None".';
  }
  if (m.includes('service_disabled') || m.includes('has not been used') || m.includes('is disabled')) {
    return 'The Generative Language API is not enabled for this key\'s Google Cloud project. Enable "Generative Language API" in Google Cloud Console > APIs & Services > Library.';
  }
  if (m.includes('api_key_service_blocked') || m.includes('are blocked')) {
    return 'Your key\'s API restrictions block Gemini. In Google Cloud Console > Credentials, set API restrictions to "Don\'t restrict key" or add "Generative Language API".';
  }
  if (m.includes('leaked') || m.includes('reported as')) {
    return 'Google disabled this API key because it was exposed publicly. Create a brand-new key in Google AI Studio and update GEMINI_API_KEY in Vercel.';
  }
  if (m.includes('api key not valid') || m.includes('api_key_invalid')) {
    return 'Google says the API key is invalid. Re-copy it from Google AI Studio into GEMINI_API_KEY in Vercel (no spaces or quotes) and redeploy.';
  }
  return 'Unable to authenticate with Google Gemini. Create a fresh key in Google AI Studio with Application restrictions = None, set it as GEMINI_API_KEY in Vercel, and redeploy.';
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
    message.includes('overloaded') ||
    message.includes('timeout') ||
    message.includes('timed out') ||
    message.includes('deadline')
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
  const apiKeys = getApiKeys();
  if (apiKeys.length === 0) {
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

  const makeClient = (apiKey: string) =>
    new GoogleGenAI(
      isHostedSandbox
        ? { apiKey, httpOptions: { headers: { 'User-Agent': 'aistudio-build' } } }
        : { apiKey }
    );
  let keyIdx = 0;
  let ai = makeClient(apiKeys[keyIdx]);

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
          // Allow room for the JSON answer (never truncate mid-JSON).
          maxOutputTokens: Math.max((params.maxTokens ?? 1000) * 3, 2048),
          // Gemini 2.5 "thinking" makes responses slow enough to hit Vercel's
          // timeout (504). Turn it off for these short copywriting tasks.
          ...(activeModel.includes('2.5')
            ? { thinkingConfig: { thinkingBudget: 0 } }
            : {}),
          // Fail fast so fallback models/retries can run before Vercel kills us.
          httpOptions: { timeout: 22000 },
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
        // Try the backup key (if configured) before giving up.
        if (keyIdx + 1 < apiKeys.length) {
          keyIdx++;
          ai = makeClient(apiKeys[keyIdx]);
          console.warn('Primary Gemini key rejected; retrying with backup key.');
          continue;
        }
        throw new AiProviderError(describeAuthFailure(safeMsg), 403, 'AI_AUTH_ERROR');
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
