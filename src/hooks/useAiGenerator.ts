import { useCallback, useEffect, useState } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';

export interface AiQuota {
  allowed: boolean;
  remaining: number;
  used: number;
  limit: number;
  resetAt: string;
  aiConfigured?: boolean;
  provider?: string;
  model?: string;
}

function getVisitorToken(): string {
  if (typeof window === 'undefined') return 'browser';
  const key = 'craftmargin_visitor_token';
  try {
    let token = localStorage.getItem(key);
    if (!token) {
      token = `v_${Math.random().toString(36).slice(2, 12)}${Date.now().toString(36)}`;
      localStorage.setItem(key, token);
    }
    return token;
  } catch {
    return 'visitor';
  }
}

function safeParseJson<T>(rawText: string): T | null {
  try {
    return JSON.parse(rawText) as T;
  } catch {
    return null;
  }
}

function formatNonJsonHttpError(status: number, endpoint: string): string {
  if (status === 404) {
    return `AI API endpoint (${endpoint}) returned 404 Not Found. Verify Vercel serverless deployment and routing.`;
  }
  if (status === 504) {
    return 'The AI request timed out (504). Please try again in a moment.';
  }
  if (status >= 500) {
    return `Server error (HTTP ${status}) on ${endpoint}. Check Vercel Function logs and GEMINI_API_KEY configuration.`;
  }
  return `Unexpected server response (HTTP ${status}) from ${endpoint}. Please try again.`;
}

export function useAiGenerator<TResult>(toolId: string) {
  const [data, setData] = useState<TResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [rateLimited, setRateLimited] = useState<boolean>(false);
  const [quota, setQuota] = useState<AiQuota>({
    allowed: true,
    remaining: SITE_CONFIG.aiDailyLimit,
    used: 0,
    limit: SITE_CONFIG.aiDailyLimit,
    resetAt: '',
    aiConfigured: true,
  });

  const refreshQuota = useCallback(async () => {
    try {
      const res = await fetch('/api/ai/quota', {
        headers: { 'X-Visitor-Id': getVisitorToken() },
      });
      const rawText = await res.text();
      const json = safeParseJson<AiQuota>(rawText);

      if (res.ok && json) {
        setQuota(json);
        setRateLimited(!json.allowed);
      } else if (!res.ok) {
        console.warn('Quota endpoint error:', res.status);
      }
    } catch {
      // Non-fatal quota check on initial mount
    }
  }, []);

  useEffect(() => {
    refreshQuota();
  }, [refreshQuota]);

  const generate = useCallback(
    async (inputs: Record<string, string>) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/ai/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Visitor-Id': getVisitorToken(),
          },
          body: JSON.stringify({ tool: toolId, inputs }),
        });

        const rawText = await res.text();
        const payload = safeParseJson<{
          ok?: boolean;
          data?: TResult;
          quota?: AiQuota;
          error?: string;
          code?: string;
        }>(rawText);

        if (!payload) {
          setError(formatNonJsonHttpError(res.status, '/api/ai/generate'));
          return;
        }

        if (payload.quota) {
          setQuota((prev) => ({ ...prev, ...payload.quota }));
        }

        if (!res.ok) {
          if (payload.code === 'DAILY_LIMIT_REACHED') {
            setRateLimited(true);
          }
          if (payload.code === 'AI_NOT_CONFIGURED') {
            setQuota((prev) => ({ ...prev, aiConfigured: false }));
          }
          setError(
            payload.error ||
              `AI request failed (HTTP ${res.status}). Please try again in a minute.`
          );
          return;
        }

        setRateLimited(false);
        setData(payload.data ?? null);
      } catch {
        setError(
          'Unable to reach /api/ai/generate. Please check your internet connection and try again.'
        );
      } finally {
        setLoading(false);
      }
    },
    [toolId]
  );

  return {
    data,
    loading,
    error,
    rateLimited,
    quota,
    generate,
  };
}
