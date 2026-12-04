import { useCallback, useEffect, useState } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';

export interface AiQuota {
  allowed: boolean;
  remaining: number;
  used: number;
  limit: number;
  resetAt: string;
  aiConfigured?: boolean;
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
      if (res.ok) {
        const json = (await res.json()) as AiQuota;
        setQuota(json);
        setRateLimited(!json.allowed);
      }
    } catch {
      // Non-fatal quota check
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

        const payload = (await res.json()) as {
          ok?: boolean;
          data?: TResult;
          quota?: AiQuota;
          error?: string;
          code?: string;
        };

        if (payload.quota) {
          setQuota((prev) => ({ ...prev, ...payload.quota }));
        }

        if (!res.ok) {
          if (payload.code === 'DAILY_LIMIT_REACHED') {
            setRateLimited(true);
          }
          setError(payload.error || 'Could not generate suggestions right now.');
          return;
        }

        setRateLimited(false);
        setData(payload.data ?? null);
      } catch {
        setError('Network error while connecting to the AI service. Please try again.');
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
