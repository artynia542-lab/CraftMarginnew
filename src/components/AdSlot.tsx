import { useEffect, useRef } from 'react';
import {
  ADSENSE_CONFIG,
  isAdSenseActive,
  isValidAdSenseSlotId,
} from '../config/adsenseConfig';
import { useConsent } from '../context/ConsentContext';

export type AdSlotFormat = 'horizontal' | 'rectangle' | 'sidebar';

interface AdSlotProps {
  slotId: string;
  format?: AdSlotFormat;
  label?: string;
  className?: string;
}

const FORMAT_DIMENSIONS: Record<AdSlotFormat, { minHeightClass: string; sizeHint: string }> = {
  horizontal: {
    minHeightClass: 'min-h-[100px] sm:min-h-[112px]',
    sizeHint: 'Responsive Leaderboard (728×90 / Mobile 320×100)',
  },
  rectangle: {
    minHeightClass: 'min-h-[250px]',
    sizeHint: 'In-Content Rectangle (336×280 / 728×90)',
  },
  sidebar: {
    minHeightClass: 'min-h-[280px] lg:min-h-[600px]',
    sizeHint: 'Desktop Sidebar Unit (300×250 / 300×600)',
  },
};

export function AdSlot({
  slotId,
  format = 'horizontal',
  label = 'Advertisement',
  className = '',
}: AdSlotProps) {
  const { consent, openModal } = useConsent();
  const pushedRef = useRef(false);

  const adsEnabledAndApproved = isAdSenseActive();
  const slotIsValid = isValidAdSenseSlotId(slotId);
  const canServeLiveAd = adsEnabledAndApproved && slotIsValid && consent.advertising;
  const showPreview = !adsEnabledAndApproved && ADSENSE_CONFIG.showEmptyContainerPreview;

  useEffect(() => {
    if (!canServeLiveAd || pushedRef.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {
      // AdSense script may still be initializing
    }
  }, [canServeLiveAd]);

  // Reset push flag if consent is withdrawn and re-granted later
  useEffect(() => {
    if (!canServeLiveAd) {
      pushedRef.current = false;
    }
  }, [canServeLiveAd]);

  // Hide empty ad containers completely when ads are disabled, unapproved, or lack consent
  if (!canServeLiveAd && !showPreview) {
    return null;
  }

  const dims = FORMAT_DIMENSIONS[format];

  return (
    <aside
      aria-label={label}
      className={`my-6 rounded-xl border border-slate-200/90 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/50 ${className}`}
    >
      <div className="mb-2 flex items-center justify-between text-[11px] font-medium tracking-wide text-slate-500 dark:text-slate-400">
        <span>{label}</span>
        <button
          type="button"
          onClick={openModal}
          className="underline decoration-slate-300 underline-offset-2 hover:text-slate-700 dark:decoration-slate-700 dark:hover:text-slate-200"
        >
          Ad &amp; Cookie Settings
        </button>
      </div>

      <div
        className={`flex w-full items-center justify-center overflow-hidden rounded-lg border border-slate-200/80 bg-white/80 dark:border-slate-800 dark:bg-slate-950/40 ${dims.minHeightClass}`}
      >
        {canServeLiveAd ? (
          <ins
            className="adsbygoogle block w-full"
            style={{ display: 'block' }}
            data-ad-client={ADSENSE_CONFIG.publisherId}
            data-ad-slot={slotId}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        ) : (
          <div className="max-w-sm px-4 py-3 text-center text-xs text-slate-500 dark:text-slate-400">
            <p className="font-medium text-slate-600 dark:text-slate-300">
              Preview Reserved Ad Slot ({slotId})
            </p>
            <p className="mt-0.5">{dims.sizeHint}</p>
          </div>
        )}
      </div>
    </aside>
  );
}
