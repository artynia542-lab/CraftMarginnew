import { GoogleGenAI } from '@google/genai';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
export const DEFAULT_OPENROUTER_MODEL = 'openrouter/free';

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

function geminiKey(): string {
  const key = process.env.GEMINI_API_KEY?.trim() || '';
  return ['MY_GEMINI_API_KEY', 'your_api_key_here', 'YOUR_GEMINI_API_KEY'].includes(key) ? '' : key;
}

function openRouterKey(): string {
  const key = process.env.OPENROUTER_API_KEY?.trim() || '';
  return ['your_api_key_here', 'YOUR_OPENROUTER_API_KEY'].includes(key) ? '' : key;
}

export function isAiConfigured(): boolean {
  return Boolean(geminiKey() || openRouterKey());
}

export function getActiveModel(): string {
  return geminiKey()
    ? process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL
    : process.env.OPENROUTER_MODEL?.trim() || DEFAULT_OPENROUTER_MODEL;
}

export function getActiveProvider(): string {
  return geminiKey() ? 'gemini' : openRouterKey() ? 'openrouter' : 'unconfigured';
}

export interface GenerateJsonParams {
  system: string;
  user: string;
  maxTokens?: number;
}

function parseJson(text: string): Record<string, unknown> {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
    throw new AiProviderError('The AI provider returned invalid JSON. Please try again.', 502, 'AI_PARSE_ERROR');
  }
}

async function generateWithOpenRouter(params: GenerateJsonParams): Promise<Record<string, unknown>> {
  const key = openRouterKey();
  if (!key) throw new AiProviderError('OpenRouter backup is not configured. Add OPENROUTER_API_KEY in Vercel.', 503, 'AI_BACKUP_NOT_CONFIGURED');

  let response: Response;
  try {
    response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + key,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.SITE_URL?.trim() || 'https://craftmargin.com',
        'X-Title': 'CraftMargin',
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL?.trim() || DEFAULT_OPENROUTER_MODEL,
        messages: [
          { role: 'system', content: params.system + '\n\nReturn only a valid JSON object, without markdown fences.' },
          { role: 'user', content: params.user },
        ],
        ...(params.maxTokens ? { max_tokens: params.maxTokens } : {}),
      }),
      signal: AbortSignal.timeout(25000),
    });
  } catch {
    throw new AiProviderError('OpenRouter backup could not be reached. Please try again shortly.', 502, 'OPENROUTER_CONNECTION_ERROR');
  }

  const payload = await response.json().catch(() => ({})) as Record<string, any>;
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new AiProviderError('OpenRouter rejected the API key. Check OPENROUTER_API_KEY in Vercel.', 502, 'OPENROUTER_AUTH_ERROR');
    }
    if (response.status === 402 || response.status === 429) {
      throw new AiProviderError('OpenRouter free-model limit is unavailable right now. Please try again later.', 429, 'OPENROUTER_LIMIT');
    }
    throw new AiProviderError('OpenRouter could not complete this request. Please try again shortly.', 502, 'OPENROUTER_UPSTREAM_ERROR');
  }

  const message = payload?.choices?.[0]?.message;
  const rawContent = message?.content;
  const answer = typeof rawContent === 'string'
    ? rawContent
    : Array.isArray(rawContent)
      ? rawContent.map((part: any) => typeof part?.text === 'string' ? part.text : '').join('\n')
      : '';

  if (!answer.trim()) {
    const finishReason = payload?.choices?.[0]?.finish_reason || 'unknown';
    const detail =
      (typeof payload?.error?.message === 'string' && payload.error.message) ||
      (typeof payload?.message === 'string' && payload.message) ||
      (typeof message?.refusal === 'string' && message.refusal) ||
      '';
    const selectedModel = typeof payload?.model === 'string' ? payload.model : 'not reported';
    const requestId = typeof payload?.id === 'string' ? payload.id : 'not reported';
    console.error('OpenRouter returned no message content', {
      status: response.status,
      model: selectedModel,
      finishReason,
      requestId,
      error: payload?.error || null,
      responseKeys: Object.keys(payload || {}),
    });
    throw new AiProviderError(
      detail
        ? `OpenRouter error: ${detail} (model: ${selectedModel})`
        : `OpenRouter returned no text. Model: ${selectedModel}; finish reason: ${finishReason}; request: ${requestId}. Check Vercel Function Logs for provider details.`,
      502,
      'OPENROUTER_EMPTY_RESPONSE'
    );
  }
  return parseJson(answer);
}

export async function generateAiJson(params: GenerateJsonParams): Promise<Record<string, unknown>> {
  const key = geminiKey();
  if (!key) {
    if (openRouterKey()) return generateWithOpenRouter(params);
    throw new AiProviderError('No AI provider is configured. Add GEMINI_API_KEY or OPENROUTER_API_KEY in Vercel.', 503, 'AI_NOT_CONFIGURED');
  }

  try {
    const ai = new GoogleGenAI({ apiKey: key });
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL,
      contents: params.user,
      config: {
        systemInstruction: params.system,
        responseMimeType: 'application/json',
        ...(params.maxTokens ? { maxOutputTokens: params.maxTokens } : {}),
      },
    });
    const text = response.text || '';
    if (!text.trim()) throw new Error('Gemini returned an empty response');
    return parseJson(text);
  } catch (error) {
    console.warn('Gemini unavailable; attempting OpenRouter backup.', error instanceof Error ? error.message : 'Unknown error');
    if (openRouterKey()) return generateWithOpenRouter(params);
    if (error instanceof AiProviderError) throw error;
    throw new AiProviderError('Gemini is temporarily unavailable. Configure OPENROUTER_API_KEY for automatic backup.', 502, 'AI_UPSTREAM_ERROR');
  }
}
