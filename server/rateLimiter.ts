/**
 * In-Memory Per-Visitor Daily Rate Limiter
 * ---------------------------------------------------------------------------
 * Limits AI generations to 5 per visitor per UTC calendar day and limits
 * contact form spam submissions.
 */

export const AI_DAILY_LIMIT = 5;

interface UsageBucket {
  dayKey: string;
  count: number;
}

const aiBuckets = new Map<string, UsageBucket>();
const contactBuckets = new Map<string, { dayKey: string; count: number }>();

function getUtcDayKey(): string {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

function getNextUtcMidnightIso(): string {
  const now = new Date();
  const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0));
  return next.toISOString();
}

function pruneStaleBuckets(map: Map<string, UsageBucket>, currentDay: string): void {
  if (map.size < 5000) return;
  for (const [k, v] of map.entries()) {
    if (v.dayKey !== currentDay) {
      map.delete(k);
    }
  }
}

export interface QuotaStatus {
  allowed: boolean;
  remaining: number;
  used: number;
  limit: number;
  resetAt: string;
}

export function peekAiQuota(visitorKey: string): QuotaStatus {
  const dayKey = getUtcDayKey();
  const bucket = aiBuckets.get(visitorKey);
  const used = bucket && bucket.dayKey === dayKey ? bucket.count : 0;
  const remaining = Math.max(0, AI_DAILY_LIMIT - used);
  return {
    allowed: remaining > 0,
    remaining,
    used,
    limit: AI_DAILY_LIMIT,
    resetAt: getNextUtcMidnightIso(),
  };
}

export function consumeAiQuota(visitorKey: string): QuotaStatus {
  const dayKey = getUtcDayKey();
  pruneStaleBuckets(aiBuckets, dayKey);
  const existing = aiBuckets.get(visitorKey);
  const usedBefore = existing && existing.dayKey === dayKey ? existing.count : 0;

  if (usedBefore >= AI_DAILY_LIMIT) {
    return {
      allowed: false,
      remaining: 0,
      used: usedBefore,
      limit: AI_DAILY_LIMIT,
      resetAt: getNextUtcMidnightIso(),
    };
  }

  const nextUsed = usedBefore + 1;
  aiBuckets.set(visitorKey, { dayKey, count: nextUsed });

  return {
    allowed: true,
    remaining: Math.max(0, AI_DAILY_LIMIT - nextUsed),
    used: nextUsed,
    limit: AI_DAILY_LIMIT,
    resetAt: getNextUtcMidnightIso(),
  };
}

export function checkContactQuota(visitorKey: string): boolean {
  const dayKey = getUtcDayKey();
  const existing = contactBuckets.get(visitorKey);
  const count = existing && existing.dayKey === dayKey ? existing.count : 0;
  if (count >= 10) return false;
  contactBuckets.set(visitorKey, { dayKey, count: count + 1 });
  return true;
}
