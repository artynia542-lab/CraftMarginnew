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
 *   - GEMINI_MODEL (defaults to 'gemini-4-hydrogen', configurable via env)
 */

export const DEFAULT_GEMINI_MODEL = 'gemini-4-hydrogen';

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
      'Gemini API configuration is missing. Create a free API key in Google AI Studio (https://aistudio.google.com/) and add GEMINI_API_KEY in Settings > Secrets or your .env file.',
      503,
      'AI_NOT_CONFIGURED'
    );
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  let activeModel = getActiveModel();
  const maxAttempts = 3;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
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
        throw new AiProviderError(
          'Gemini returned an empty response. Please try again.',
          502,
          'AI_EMPTY_RESPONSE'
        );
      }

      return extractJsonObject(rawText);
    } catch (err) {
      lastError = err;
      if (err instanceof AiProviderError) {
        throw err;
      }

      const rec = (err && typeof err === 'object' ? err : {}) as Record<string, unknown>;
      const errStatus = Number(rec.status ?? 0);
      const errMsg = err instanceof Error ? err.message : String(err);

      // If an older free-tier GEMINI_MODEL alias (e.g., gemini-2.5-flash) returns 404,
      // switch to the active free-tier Gemini model rather than failing.
      if (
        (errStatus === 404 || errMsg.toLowerCase().includes('not_found')) &&
        activeModel !== DEFAULT_GEMINI_MODEL
      ) {
        console.warn(
          `Model "${activeModel}" unavailable (404); using active free-tier model "${DEFAULT_GEMINI_MODEL}".`
        );
        activeModel = DEFAULT_GEMINI_MODEL;
        continue;
      }

      if (isUpstreamRateLimitOrBusy(err) && attempt < maxAttempts) {
        await sleep(900 * attempt);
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
  const msg = lastError instanceof Error ? lastError.message : String(lastError);
  console.error('Gemini provider error:', { status, model: activeModel, msg });

  if (
    status === 403 ||
    msg.toLowerCase().includes('permission_denied') ||
    msg.toLowerCase().includes('api_key_invalid')
  ) {
    throw new AiProviderError(
      'Unable to authenticate with Gemini. Please verify your GEMINI_API_KEY in Settings > Secrets.',
      403,
      'AI_AUTH_ERROR'
    );
  }

  if (status === 404 || msg.toLowerCase().includes('not_found')) {
    throw new AiProviderError(
      `Configured Gemini model "${activeModel}" was not found. Check GEMINI_MODEL in your environment.`,
      404,
      'AI_MODEL_NOT_FOUND'
    );
  }

  throw new AiProviderError(
    `Unable to reach Google Gemini right now (${status || 'network'}). Please try again in a minute.`,
    502,
    'AI_UPSTREAM_ERROR'
  );
}
