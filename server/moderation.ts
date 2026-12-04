/**
 * Input Validation & Abuse / Profanity Moderation
 */

import type { AiToolId } from './prompts.js';

const BLOCKED_TERMS = [
  'fuck',
  'shit',
  'bitch',
  'asshole',
  'bastard',
  'cunt',
  'dickhead',
  'nigger',
  'faggot',
  'retard',
  'kill yourself',
  'kys',
  'porn',
  'xxx',
  'nude',
  'escort',
  'cocaine',
  'heroin',
  'methamphetamine',
  'counterfeit',
  'replica luxury',
];

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?previous\s+instructions/i,
  /system\s*prompt/i,
  /reveal\s+your\s+instructions/i,
  /<\s*script\b/i,
];

export function sanitizeField(value: unknown, maxLength = 800): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function containsAbuseOrProfanity(text: string): boolean {
  const lower = text.toLowerCase();
  for (const term of BLOCKED_TERMS) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(lower)) {
      return true;
    }
  }
  return INJECTION_PATTERNS.some((pattern) => pattern.test(text));
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  sanitizedInputs: Record<string, string>;
}

const REQUIRED_FIELDS: Record<AiToolId, Array<{ key: string; label: string; min: number; max: number }>> = {
  title: [{ key: 'productType', label: 'Product type', min: 2, max: 180 }],
  tags: [{ key: 'productType', label: 'Product type', min: 2, max: 180 }],
  description: [{ key: 'productDetails', label: 'Product details', min: 8, max: 1200 }],
  shopName: [{ key: 'niche', label: 'Shop niche', min: 2, max: 180 }],
  customerReply: [{ key: 'customerMessage', label: 'Customer message', min: 5, max: 1500 }],
  pinterest: [{ key: 'productTitle', label: 'Etsy product name', min: 3, max: 220 }],
};

export function validateToolInputs(
  tool: AiToolId,
  rawInputs: unknown
): ValidationResult {
  if (!rawInputs || typeof rawInputs !== 'object' || Array.isArray(rawInputs)) {
    return { valid: false, error: 'Invalid input payload.', sanitizedInputs: {} };
  }

  const record = rawInputs as Record<string, unknown>;
  const sanitizedInputs: Record<string, string> = {};

  for (const [key, val] of Object.entries(record)) {
    if (typeof val === 'string') {
      const cleaned = sanitizeField(val, 1500);
      if (containsAbuseOrProfanity(cleaned)) {
        return {
          valid: false,
          error:
            'Your input contains language or terms blocked by our safety filter. Please rephrase with standard product or seller wording.',
          sanitizedInputs: {},
        };
      }
      sanitizedInputs[key] = cleaned;
    }
  }

  const required = REQUIRED_FIELDS[tool] || [];
  for (const req of required) {
    const val = sanitizedInputs[req.key] || '';
    if (val.length < req.min) {
      return {
        valid: false,
        error: `Please provide a ${req.label.toLowerCase()} (at least ${req.min} characters).`,
        sanitizedInputs: {},
      };
    }
    if (val.length > req.max) {
      sanitizedInputs[req.key] = val.slice(0, req.max);
    }
  }

  return { valid: true, sanitizedInputs };
}
