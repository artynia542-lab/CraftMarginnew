/**
 * Central Site & Monetization Configuration
 * ---------------------------------------------------------------------------
 * - `siteUrl` and `domain` automatically adapt to your live Vercel subdomain
 *   (e.g., https://your-project.vercel.app) or custom domain via window.location
 *   or optional `VITE_SITE_URL` / `SITE_URL` environment variables.
 * - Replace the placeholder email strings below once you set up your own
 *   contact and privacy mailboxes.
 * - Google AdSense IDs and approval state live in `src/config/adsenseConfig.ts`.
 */

import { ADSENSE_CONFIG, isAdSenseActive } from './adsenseConfig';

export const PLACEHOLDER_SITE_URL = 'https://your-project.vercel.app';
export const PLACEHOLDER_DOMAIN = 'your-project.vercel.app';
export const PLACEHOLDER_CONTACT_EMAIL = 'your-contact-email@example.com';
export const PLACEHOLDER_PRIVACY_EMAIL = 'your-privacy-email@example.com';

function resolveSiteUrl(): string {
  const envUrl =
    typeof import.meta !== 'undefined' && typeof import.meta.env?.VITE_SITE_URL === 'string'
      ? import.meta.env.VITE_SITE_URL.trim()
      : '';
  if (envUrl && !envUrl.includes('your-') && !envUrl.includes('example.com')) {
    return envUrl.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return PLACEHOLDER_SITE_URL;
}

function resolveDomain(): string {
  const envUrl =
    typeof import.meta !== 'undefined' && typeof import.meta.env?.VITE_SITE_URL === 'string'
      ? import.meta.env.VITE_SITE_URL.trim()
      : '';
  if (envUrl && !envUrl.includes('your-') && !envUrl.includes('example.com')) {
    try {
      return new URL(envUrl).host;
    } catch {
      // Fallback below
    }
  }
  if (typeof window !== 'undefined' && window.location?.host) {
    return window.location.host;
  }
  return PLACEHOLDER_DOMAIN;
}

export function isEmailConfigured(email: string): boolean {
  const trimmed = email.trim().toLowerCase();
  return (
    Boolean(trimmed) &&
    !trimmed.endsWith('@example.com') &&
    !trimmed.includes('your-') &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
  );
}

export const SITE_CONFIG = {
  // Brand & Domain (Auto-adapts to Vercel subdomain; replace legalEntityName if needed)
  siteName: 'CraftMargin',
  tagline: 'Independent Pricing & Listing Toolkit for Etsy Sellers',
  get domain(): string {
    return resolveDomain();
  },
  get siteUrl(): string {
    return resolveSiteUrl();
  },

  // Contact & Legal Placeholders (Replace with your real monitored emails when ready)
  contactEmail: PLACEHOLDER_CONTACT_EMAIL,
  privacyEmail: PLACEHOLDER_PRIVACY_EMAIL,
  legalEntityName: 'CraftMargin',
  lastPolicyUpdate: 'December 2026',

  // Re-exported from centralized src/config/adsenseConfig.ts
  adsense: {
    publisherId: ADSENSE_CONFIG.publisherId,
    isConfigured: isAdSenseActive(),
    slots: {
      underHero: ADSENSE_CONFIG.slots.homeBelowHero,
      desktopSidebar: ADSENSE_CONFIG.slots.desktopSidebar,
      midToolGuide: ADSENSE_CONFIG.slots.toolBetweenOutputAndGuide,
      preFooter: ADSENSE_CONFIG.slots.preFooter,
    },
  },

  // Privacy-Friendly Analytics Placeholder
  // Supported types: 'none' | 'plausible' | 'umami' | 'fathom' | 'ga4'
  analytics: {
    provider: 'none' as 'none' | 'plausible' | 'umami' | 'fathom' | 'ga4',
    domainOrId: '', // e.g., your Vercel domain for Plausible or 'G-XXXXXXXXXX' for GA4
    scriptSrc: '', // Optional custom script URL (e.g. self-hosted Umami)
  },

  // AI Daily Quota Display (must match server/rateLimiter.ts)
  aiDailyLimit: 5,
} as const;
