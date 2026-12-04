import React, { createContext, useContext, useEffect, useState } from 'react';
import { ADSENSE_CONFIG, isAdSenseActive } from '../config/adsenseConfig';
import { SITE_CONFIG } from '../config/siteConfig';

export interface ConsentPreferences {
  necessary: true;
  analytics: boolean;
  advertising: boolean;
  decidedAt?: string;
}

interface ConsentContextValue {
  consent: ConsentPreferences;
  hasDecided: boolean;
  isModalOpen: boolean;
  acceptAll: () => void;
  rejectNonEssential: () => void;
  savePreferences: (prefs: { analytics: boolean; advertising: boolean }) => void;
  openModal: () => void;
  closeModal: () => void;
}

const STORAGE_KEY = 'craftmargin_consent_v1';

const DEFAULT_CONSENT: ConsentPreferences = {
  necessary: true,
  analytics: false,
  advertising: false,
};

const ConsentContext = createContext<ConsentContextValue | undefined>(undefined);

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    adsbygoogle?: unknown[] & { requestNonPersonalizedAds?: number; pauseAdRequests?: number };
  }
}

function updateGoogleConsentMode(prefs: ConsentPreferences) {
  if (typeof window === 'undefined') return;
  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', {
      ad_storage: prefs.advertising ? 'granted' : 'denied',
      ad_user_data: prefs.advertising ? 'granted' : 'denied',
      ad_personalization: prefs.advertising ? 'granted' : 'denied',
      analytics_storage: prefs.analytics ? 'granted' : 'denied',
    });
  }
  if (window.adsbygoogle) {
    window.adsbygoogle.pauseAdRequests = prefs.advertising ? 0 : 1;
    window.adsbygoogle.requestNonPersonalizedAds = prefs.advertising ? 0 : 1;
  }
}

function injectAdSenseIfActiveAndConsented(prefs: ConsentPreferences) {
  if (typeof document === 'undefined') return;
  if (!prefs.advertising || !isAdSenseActive()) return;

  const existing = document.querySelector(
    'script[data-craftmargin-adsense="true"], script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]'
  );
  if (existing) return;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
    ADSENSE_CONFIG.publisherId
  )}`;
  script.crossOrigin = 'anonymous';
  script.dataset.craftmarginAdsense = 'true';
  document.head.appendChild(script);
}

function injectAnalyticsIfConfigured(prefs: ConsentPreferences) {
  if (typeof document === 'undefined' || !prefs.analytics) return;
  const { provider, domainOrId, scriptSrc } = SITE_CONFIG.analytics;
  if (provider === 'none' || !domainOrId) return;

  const existing = document.querySelector('script[data-craftmargin-analytics="true"]');
  if (existing) return;

  const script = document.createElement('script');
  script.defer = true;
  script.dataset.craftmarginAnalytics = 'true';

  if (provider === 'plausible') {
    script.src = scriptSrc || 'https://plausible.io/js/script.js';
    script.dataset.domain = domainOrId;
  } else if (provider === 'umami') {
    if (!scriptSrc) return;
    script.src = scriptSrc;
    script.dataset.websiteId = domainOrId;
  } else if (provider === 'fathom') {
    script.src = scriptSrc || 'https://cdn.usefathom.com/script.js';
    script.dataset.site = domainOrId;
  } else if (provider === 'ga4') {
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(domainOrId)}`;
    document.head.appendChild(script);
    if (typeof window.gtag === 'function') {
      window.gtag('js', new Date());
      window.gtag('config', domainOrId, { anonymize_ip: true });
    }
    return;
  }

  document.head.appendChild(script);
}

export function ConsentProvider({ children }: { children: React.ReactNode }) {
  const [consent, setConsent] = useState<ConsentPreferences>(DEFAULT_CONSENT);
  const [hasDecided, setHasDecided] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        setHasDecided(false);
        return;
      }
      const parsed = JSON.parse(raw) as ConsentPreferences;
      const normalized: ConsentPreferences = {
        necessary: true,
        analytics: Boolean(parsed.analytics),
        advertising: Boolean(parsed.advertising),
        decidedAt: parsed.decidedAt,
      };
      setConsent(normalized);
      setHasDecided(true);
      updateGoogleConsentMode(normalized);
      injectAdSenseIfActiveAndConsented(normalized);
      injectAnalyticsIfConfigured(normalized);
    } catch {
      setHasDecided(false);
    }
  }, []);

  const persist = (next: ConsentPreferences) => {
    const stamped: ConsentPreferences = {
      ...next,
      necessary: true,
      decidedAt: new Date().toISOString(),
    };
    setConsent(stamped);
    setHasDecided(true);
    setIsModalOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
    } catch {
      // Ignore storage error
    }
    updateGoogleConsentMode(stamped);
    injectAdSenseIfActiveAndConsented(stamped);
    injectAnalyticsIfConfigured(stamped);
  };

  const acceptAll = () => persist({ necessary: true, analytics: true, advertising: true });
  const rejectNonEssential = () => persist({ necessary: true, analytics: false, advertising: false });
  const savePreferences = (prefs: { analytics: boolean; advertising: boolean }) =>
    persist({ necessary: true, analytics: prefs.analytics, advertising: prefs.advertising });

  return (
    <ConsentContext.Provider
      value={{
        consent,
        hasDecided,
        isModalOpen,
        acceptAll,
        rejectNonEssential,
        savePreferences,
        openModal: () => setIsModalOpen(true),
        closeModal: () => setIsModalOpen(false),
      }}
    >
      {children}
    </ConsentContext.Provider>
  );
}

export function useConsent(): ConsentContextValue {
  const ctx = useContext(ConsentContext);
  if (!ctx) throw new Error('useConsent must be used inside ConsentProvider');
  return ctx;
}
