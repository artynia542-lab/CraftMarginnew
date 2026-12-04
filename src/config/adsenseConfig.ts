/**
 * Centralized Google AdSense Configuration
 * ---------------------------------------------------------------------------
 * IMPORTANT:
 * - Keep `enabled: false` and `approved: false` until you have:
 *   1. Inserted your real Google AdSense Publisher ID (`ca-pub-...`)
 *   2. Replaced all four Ad Slot IDs with real slot IDs from your AdSense account
 *   3. Updated `/public/ads.txt` with your real publisher line
 *   4. Received AdSense site approval
 *
 * When disabled or unapproved, `<AdSlot />` hides empty containers completely
 * so visitors never see broken boxes or fake advertisements.
 */

export const ADSENSE_PLACEHOLDER_PUBLISHER_ID = 'ca-pub-XXXXXXXXXXXXXXXX';

export const ADSENSE_PLACEHOLDER_SLOTS = {
  homeBelowHero: '1111111111',
  desktopSidebar: '2222222222',
  toolBetweenOutputAndGuide: '3333333333',
  preFooter: '4444444444',
} as const;

const PLACEHOLDER_SLOT_SET = new Set<string>(Object.values(ADSENSE_PLACEHOLDER_SLOTS));

export const ADSENSE_CONFIG = {
  /** Master switch: set both `enabled` and `approved` to `true` only after approval. */
  enabled: false,
  approved: false,

  /** Optional local-only flag for developers who want to visualize empty reserved slots. Keep `false` in production. */
  showEmptyContainerPreview: false,

  /** Replace with your approved Google AdSense Publisher ID (format: ca-pub-1234567890123456). */
  publisherId: ADSENSE_PLACEHOLDER_PUBLISHER_ID,

  /** Replace each placeholder with the numeric Ad Unit ID created in Google AdSense. */
  slots: {
    /** Placement 1: Homepage, directly below the hero section */
    homeBelowHero: ADSENSE_PLACEHOLDER_SLOTS.homeBelowHero,
    /** Placement 2: Desktop sidebar on tool pages */
    desktopSidebar: ADSENSE_PLACEHOLDER_SLOTS.desktopSidebar,
    /** Placement 3: Tool pages, between calculator/AI results and the educational guide */
    toolBetweenOutputAndGuide: ADSENSE_PLACEHOLDER_SLOTS.toolBetweenOutputAndGuide,
    /** Placement 4: All content pages, positioned above the footer */
    preFooter: ADSENSE_PLACEHOLDER_SLOTS.preFooter,
  },
} as const;

export function isValidAdSensePublisherId(publisherId: string): boolean {
  return /^ca-pub-\d{16}$/.test(publisherId.trim());
}

export function isValidAdSenseSlotId(slotId: string): boolean {
  const trimmed = slotId.trim();
  return /^\d{8,14}$/.test(trimmed) && !PLACEHOLDER_SLOT_SET.has(trimmed);
}

export function isAdSenseActive(): boolean {
  return (
    ADSENSE_CONFIG.enabled &&
    ADSENSE_CONFIG.approved &&
    isValidAdSensePublisherId(ADSENSE_CONFIG.publisherId)
  );
}
