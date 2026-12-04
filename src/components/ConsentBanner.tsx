import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useConsent } from '../context/ConsentContext';

export function ConsentBanner() {
  const {
    consent,
    hasDecided,
    isModalOpen,
    acceptAll,
    rejectNonEssential,
    savePreferences,
    openModal,
    closeModal,
  } = useConsent();

  const [analyticsEnabled, setAnalyticsEnabled] = useState(consent.analytics);
  const [advertisingEnabled, setAdvertisingEnabled] = useState(consent.advertising);

  useEffect(() => {
    setAnalyticsEnabled(consent.analytics);
    setAdvertisingEnabled(consent.advertising);
  }, [consent, isModalOpen]);

  return (
    <>
      {!hasDecided && !isModalOpen && (
        <div
          role="dialog"
          aria-label="Cookie and privacy consent"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
              We use essential storage for theme preferences and optional cookies for analytics and
              Google AdSense to keep our Etsy seller tools free. Advertising and analytics remain
              blocked until you grant consent.{' '}
              <Link
                to="/cookie-policy"
                className="font-medium text-slate-900 underline underline-offset-2 dark:text-white"
              >
                Cookie Policy
              </Link>
              .
            </p>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={openModal}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Customize preferences
              </button>
              <button
                type="button"
                onClick={rejectNonEssential}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Reject optional cookies
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className="rounded-lg bg-[#F1641E] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#d95615] whitespace-nowrap"
              >
                Accept all
              </button>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="consent-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="consent-modal-title"
                  className="font-display text-lg font-bold text-slate-900 dark:text-white"
                >
                  Privacy &amp; Cookie Preferences
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  Manage GDPR/CCPA consent for optional cookies. Advertising and analytics remain
                  disabled unless explicitly enabled below.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close privacy preferences"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Essential Storage
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Stores your light/dark theme choice and consent selection. Always active.
                  </p>
                </div>
                <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                  Always On
                </span>
              </div>

              <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-slate-200 p-3.5 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Advertising (Google AdSense)
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Allows Google AdSense to load and update Google Consent Mode (ad_storage,
                    ad_user_data, ad_personalization).
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={advertisingEnabled}
                  onChange={(e) => setAdvertisingEnabled(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 accent-[#F1641E]"
                />
              </label>

              <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-slate-200 p-3.5 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Privacy-Friendly Analytics
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Helps us understand which calculators and guides are most helpful to sellers.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={analyticsEnabled}
                  onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 accent-[#F1641E]"
                />
              </label>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={rejectNonEssential}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Reject optional cookies
              </button>
              <button
                type="button"
                onClick={() =>
                  savePreferences({
                    analytics: analyticsEnabled,
                    advertising: advertisingEnabled,
                  })
                }
                className="rounded-lg border border-slate-900 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:border-white dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
              >
                Save preferences
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className="rounded-lg bg-[#F1641E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#d95615]"
              >
                Accept all
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
