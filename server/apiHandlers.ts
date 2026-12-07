import type { IncomingMessage, ServerResponse } from 'node:http';
import { AiProviderError, generateAiJson, getActiveModel, getActiveProvider, isAiConfigured } from '../lib/ai.js';
import { containsAbuseOrProfanity, sanitizeField, validateToolInputs } from './moderation.js';
import { buildPromptForTool, type AiToolId } from './prompts.js';
import { AI_DAILY_LIMIT, checkContactQuota, consumeAiQuota, peekAiQuota } from './rateLimiter.js';
import { SITE_ROUTES } from './sitemapData.js';

export interface ApiRequest extends IncomingMessage {
  body?: unknown;
  ip?: string;
}

export interface ApiResponse extends ServerResponse {
  status?: (code: number) => ApiResponse;
  json?: (data: unknown) => void;
  send?: (body: string) => void;
}

const VALID_TOOLS: ReadonlySet<string> = new Set([
  'title',
  'tags',
  'description',
  'shopName',
  'customerReply',
  'pinterest',
]);

function sendJson(res: ApiResponse, statusCode: number, data: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

function sendText(res: ApiResponse, statusCode: number, contentType: string, body: string): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', `${contentType}; charset=utf-8`);
  res.end(body);
}

async function readJsonBody(req: ApiRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string' && req.body.trim().length > 0) {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  }

  if (req.readableEnded) {
    return {};
  }

  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let total = 0;
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve({});
      }
    }, 3000);

    req.on('data', (chunk: Buffer | string) => {
      const buf = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
      total += buf.length;
      if (total > 16 * 1024) {
        if (!settled) {
          settled = true;
          resolve({});
        }
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      clearTimeout(timer);
      if (settled) return;
      settled = true;
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(raw);
        resolve(
          parsed && typeof parsed === 'object' && !Array.isArray(parsed)
            ? (parsed as Record<string, unknown>)
            : {}
        );
      } catch {
        resolve({});
      }
    });

    req.on('error', () => {
      clearTimeout(timer);
      if (!settled) {
        settled = true;
        resolve({});
      }
    });
  });
}

function getHeaderString(req: ApiRequest, name: string): string {
  const value = req.headers[name];
  if (Array.isArray(value)) return value[0] || '';
  return typeof value === 'string' ? value : '';
}

export function getVisitorKey(req: ApiRequest): string {
  const forwarded = getHeaderString(req, 'x-forwarded-for');
  const realIp = getHeaderString(req, 'x-real-ip');
  const ip =
    forwarded.split(',')[0]?.trim() ||
    realIp.trim() ||
    req.ip ||
    req.socket?.remoteAddress ||
    'unknown';
  const rawToken = getHeaderString(req, 'x-visitor-id');
  const clientToken = rawToken.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
  return clientToken ? `${ip}:${clientToken}` : ip;
}

function isValidConfiguredUrl(url: string): boolean {
  const trimmed = url.trim();
  const lower = trimmed.toLowerCase();
  return (
    (lower.startsWith('https://') || lower.startsWith('http://')) &&
    !lower.includes('your-') &&
    !lower.includes('example.com') &&
    !lower.includes('my_app_url')
  );
}

export function getBaseUrl(req: ApiRequest): string {
  const configuredSiteUrl = process.env.SITE_URL?.trim();
  if (configuredSiteUrl && isValidConfiguredUrl(configuredSiteUrl)) {
    return configuredSiteUrl.replace(/\/+$/, '');
  }

  const hostHeader = getHeaderString(req, 'x-forwarded-host') || getHeaderString(req, 'host');
  if (hostHeader) {
    const cleanHost = hostHeader.split(',')[0].trim();
    const protoHeader = getHeaderString(req, 'x-forwarded-proto');
    const isLocal =
      cleanHost.startsWith('localhost') ||
      cleanHost.startsWith('127.0.0.1') ||
      cleanHost.startsWith('0.0.0.0');
    const proto = protoHeader ? protoHeader.split(',')[0].trim() : isLocal ? 'http' : 'https';
    return `${proto}://${cleanHost}`;
  }

  const vercelProdUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProdUrl) {
    return `https://${vercelProdUrl.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
  }

  const appUrl = process.env.APP_URL?.trim();
  if (appUrl && isValidConfiguredUrl(appUrl)) {
    return appUrl.replace(/\/+$/, '');
  }

  return 'http://localhost:3000';
}

/**
 * Enforce Etsy's hard tag limits in server code (never rely on prompt alone):
 * - Exactly 13 unique tags
 * - Every tag <= 20 characters
 * - Clean alphanumeric + spaces only
 */
export function enforceEtsyTags(rawTags: unknown, inputs: Record<string, string>): string[] {
  const candidateList: string[] = Array.isArray(rawTags)
    ? rawTags.filter((item): item is string => typeof item === 'string')
    : [];

  const seen = new Set<string>();
  const finalTags: string[] = [];

  const pushNormalized = (raw: string) => {
    if (finalTags.length >= 13) return;
    const cleaned = raw
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleaned) return;

    let fitted = cleaned;
    if (fitted.length > 20) {
      const slice = fitted.slice(0, 20);
      const lastSpace = slice.lastIndexOf(' ');
      fitted = (lastSpace >= 8 ? slice.slice(0, lastSpace) : slice).trim();
    }

    if (fitted.length >= 2 && fitted.length <= 20 && !seen.has(fitted)) {
      seen.add(fitted);
      finalTags.push(fitted);
    }
  };

  for (const tag of candidateList) {
    pushNormalized(tag);
  }

  const baseTopic = (inputs.productType || 'handmade item')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const firstWord = baseTopic.split(' ')[0] || 'craft';
  const fallbackTemplates = [
    `${firstWord} gift`,
    `custom ${firstWord}`,
    `handmade ${firstWord}`,
    `${firstWord} decor`,
    `artisan ${firstWord}`,
    `unique ${firstWord}`,
    `gift for her`,
    `gift for him`,
    `housewarming gift`,
    `birthday gift idea`,
    `small business shop`,
    `handcrafted gift`,
    `etsy gift idea`,
    `personalized gift`,
    `ready to ship`,
  ];

  for (const fb of fallbackTemplates) {
    if (finalTags.length >= 13) break;
    pushNormalized(fb);
  }

  return finalTags.slice(0, 13);
}

export function normalizeAiResult(
  tool: AiToolId,
  parsed: Record<string, unknown>,
  inputs: Record<string, string>
) {
  switch (tool) {
    case 'title': {
      const items = Array.isArray(parsed.titles) ? parsed.titles : [];
      const titles = items
        .slice(0, 5)
        .map((item) => {
          const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
          const rawTitle = typeof obj.title === 'string' ? obj.title.trim() : '';
          const trimmed = rawTitle.length > 140 ? rawTitle.slice(0, 137).trim() + '...' : rawTitle;
          return {
            title: trimmed,
            charCount: trimmed.length,
            focusAngle: typeof obj.focusAngle === 'string' ? obj.focusAngle.trim() : 'SEO Title',
          };
        })
        .filter((t) => t.title.length > 0);
      return { titles };
    }

    case 'tags': {
      const tags = enforceEtsyTags(parsed.tags, inputs);
      return { tags };
    }

    case 'description': {
      return {
        hook: typeof parsed.hook === 'string' ? parsed.hook.trim() : '',
        details: typeof parsed.details === 'string' ? parsed.details.trim() : '',
        sizing: typeof parsed.sizing === 'string' ? parsed.sizing.trim() : '',
        shippingAndCare:
          typeof parsed.shippingAndCare === 'string' ? parsed.shippingAndCare.trim() : '',
      };
    }

    case 'shopName': {
      const items = Array.isArray(parsed.names) ? parsed.names : [];
      const names = items
        .slice(0, 15)
        .map((item) => {
          const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
          const rawName = typeof obj.name === 'string' ? obj.name.replace(/[^a-zA-Z0-9]/g, '') : '';
          const cleanName = rawName.slice(0, 20);
          return {
            name: cleanName,
            tagline: typeof obj.tagline === 'string' ? obj.tagline.trim() : '',
          };
        })
        .filter((n) => n.name.length >= 3);
      return { names };
    }

    case 'customerReply': {
      return {
        reply: typeof parsed.reply === 'string' ? parsed.reply.trim() : '',
        internalTip: typeof parsed.internalTip === 'string' ? parsed.internalTip.trim() : '',
      };
    }

    case 'pinterest': {
      const titlesRaw = Array.isArray(parsed.pinTitles) ? parsed.pinTitles : [];
      const descRaw = Array.isArray(parsed.pinDescriptions) ? parsed.pinDescriptions : [];
      const pinTitles = titlesRaw
        .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
        .slice(0, 5)
        .map((t) => (t.trim().length > 100 ? t.trim().slice(0, 97).trim() + '...' : t.trim()));
      const pinDescriptions = descRaw
        .filter((d): d is string => typeof d === 'string' && d.trim().length > 0)
        .slice(0, 3)
        .map((d) => d.trim());
      return { pinTitles, pinDescriptions };
    }
  }
}

export function handleAiQuota(req: ApiRequest, res: ApiResponse): void {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Visitor-Id');
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method && req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const visitorKey = getVisitorKey(req);
  const quota = peekAiQuota(visitorKey);
  sendJson(res, 200, {
    ...quota,
    aiConfigured: isAiConfigured(),
    provider: getActiveProvider(),
    model: getActiveModel(),
  });
}

export async function handleAiGenerate(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Visitor-Id');
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method && req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const body = await readJsonBody(req);
  const { tool, inputs } = body;

  if (typeof tool !== 'string' || !VALID_TOOLS.has(tool)) {
    sendJson(res, 400, { error: 'Unsupported AI tool requested.' });
    return;
  }

  const aiTool = tool as AiToolId;
  const validation = validateToolInputs(aiTool, inputs);
  if (!validation.valid) {
    sendJson(res, 400, { error: validation.error });
    return;
  }

  if (!isAiConfigured()) {
    sendJson(res, 503, {
      code: 'AI_NOT_CONFIGURED',
      error:
        'Gemini API configuration is missing. Get a free key from Google AI Studio (https://aistudio.google.com/) and set GEMINI_API_KEY in your server environment variables.',
    });
    return;
  }

  const visitorKey = getVisitorKey(req);
  const currentQuota = peekAiQuota(visitorKey);
  if (!currentQuota.allowed) {
    sendJson(res, 429, {
      code: 'DAILY_LIMIT_REACHED',
      error: `You have reached today's free limit of ${AI_DAILY_LIMIT} AI generations. Your daily allowance resets at 00:00 UTC.`,
      quota: currentQuota,
    });
    return;
  }

  try {
    const prompt = buildPromptForTool(aiTool, validation.sanitizedInputs);
    const parsed = await generateAiJson({
      system: prompt.system,
      user: prompt.user,
      maxTokens: prompt.maxTokens,
    });
    const data = normalizeAiResult(aiTool, parsed, validation.sanitizedInputs);

    const updatedQuota = consumeAiQuota(visitorKey);
    res.setHeader('X-RateLimit-Remaining', String(updatedQuota.remaining));
    sendJson(res, 200, {
      ok: true,
      tool: aiTool,
      data,
      quota: updatedQuota,
    });
  } catch (err) {
    if (err instanceof AiProviderError) {
      sendJson(res, err.status, {
        code: err.code,
        error: err.message,
      });
      return;
    }

    console.error('AI generation error:', err instanceof Error ? err.message : err);
    sendJson(res, 502, {
      code: 'AI_UPSTREAM_ERROR',
      error: 'The AI service could not complete this request right now. Please try again in a minute.',
    });
  }
}

export async function handleContact(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method && req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const body = await readJsonBody(req);

  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    sendJson(res, 200, { ok: true, referenceId: 'CM-RECEIVED' });
    return;
  }

  const visitorKey = getVisitorKey(req);
  if (!checkContactQuota(visitorKey)) {
    sendJson(res, 429, {
      error: 'Too many messages sent today. Please try again tomorrow.',
    });
    return;
  }

  const name = sanitizeField(body.name, 100);
  const email = sanitizeField(body.email, 140);
  const subject = sanitizeField(body.subject, 160);
  const message = sanitizeField(body.message, 2500);

  if (name.length < 2) {
    sendJson(res, 400, { error: 'Please enter your name (at least 2 characters).' });
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    sendJson(res, 400, { error: 'Please enter a valid email address.' });
    return;
  }

  if (subject.length < 3) {
    sendJson(res, 400, { error: 'Please enter a subject (at least 3 characters).' });
    return;
  }

  if (message.length < 10) {
    sendJson(res, 400, { error: 'Please write a message of at least 10 characters.' });
    return;
  }

  if (containsAbuseOrProfanity(`${name} ${subject} ${message}`)) {
    sendJson(res, 400, { error: 'Message blocked by content safety filter.' });
    return;
  }

  const referenceId = `CM-${Date.now().toString(36).toUpperCase()}`;
  console.info(`[Contact Submission ${referenceId}] From: ${name} <${email}> | Subject: ${subject}`);

  sendJson(res, 200, {
    ok: true,
    referenceId,
    receivedAt: new Date().toISOString(),
  });
}

export function handleRobots(req: ApiRequest, res: ApiResponse): void {
  const baseUrl = getBaseUrl(req);
  res.setHeader('Cache-Control', 'public, max-age=3600');
  sendText(
    res,
    200,
    'text/plain',
    `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${baseUrl}/sitemap.xml\n`
  );
}

export function handleSitemap(req: ApiRequest, res: ApiResponse): void {
  const baseUrl = getBaseUrl(req);
  const today = new Date().toISOString().slice(0, 10);
  const urls = SITE_ROUTES.map(
    (route) => `  <url>
    <loc>${baseUrl}${route.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
  ).join('\n');

  res.setHeader('Cache-Control', 'public, max-age=3600');
  sendText(
    res,
    200,
    'application/xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`
  );
}
