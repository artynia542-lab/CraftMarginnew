import React from 'react';
import { Link } from 'react-router-dom';
import { AdSlot } from '../components/AdSlot';
import { ADSENSE_CONFIG } from '../config/adsenseConfig';
import { ETSY_FEE_METADATA } from '../config/etsyFeesConfig';
import { isEmailConfigured, SITE_CONFIG } from '../config/siteConfig';
import { useConsent } from '../context/ConsentContext';
import { usePageSEO } from '../hooks/usePageSEO';

function LegalShell({
  title,
  description,
  path,
  children,
}: {
  title: string;
  description: string;
  path: string;
  children: React.ReactNode;
}) {
  usePageSEO({
    title: `${title} | ${SITE_CONFIG.siteName}`,
    description,
    path,
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: title, path },
    ],
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
          {title}
        </h1>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Last updated: {SITE_CONFIG.lastPolicyUpdate} · Effective for {SITE_CONFIG.domain}
        </p>
      </header>
      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 text-[15px] leading-7 text-slate-600 sm:p-8 dark:border-slate-800 dark:bg-slate-900/75 dark:text-slate-300">
        {children}
      </div>
      <AdSlot slotId={ADSENSE_CONFIG.slots.preFooter} format="horizontal" className="mt-10" />
    </div>
  );
}

export function PrivacyPolicyPage() {
  const { openModal } = useConsent();

  return (
    <LegalShell
      title="Privacy Policy"
      description={`How ${SITE_CONFIG.siteName} handles visitor data, calculator inputs, AI generation requests, cookies, and Google AdSense advertising.`}
      path="/privacy-policy"
    >
      <section>
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          1. Overview
        </h2>
        <p className="mt-1.5">
          {SITE_CONFIG.siteName} (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;) respects
          your privacy. This Privacy Policy explains what information is processed when you use our
          calculators, AI listing generators, and educational guides at {SITE_CONFIG.domain}.{' '}
          {SITE_CONFIG.siteName} is an independent toolkit and is not affiliated with or endorsed by
          Etsy, Inc.
        </p>
      </section>

      <section>
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          2. Calculator Inputs &amp; AI Tool Prompts
        </h2>
        <p className="mt-1.5">
          Financial figures entered into the Etsy Fee Calculator, Price Calculator, and Multi-Item
          Profit Calculator are processed locally in your browser and are not transmitted to or
          stored on our servers. When you submit product details or draft messages to our AI tools,
          the text is transmitted over HTTPS to our backend route solely to generate your requested
          output via the Google Gemini API and enforce daily fair-use rate limits. We do not
          build user profiles or permanently store your prompts in a database. Please avoid pasting
          confidential personal buyer addresses or payment details into AI forms.
        </p>
      </section>

      <section>
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          3. Google AdSense &amp; Third-Party Advertising Cookies
        </h2>
        <p className="mt-1.5">
          When advertising consent is granted, Google AdSense and third-party vendors may use
          cookies (including Google&rsquo;s advertising cookies) to serve ads based on a
          user&rsquo;s prior visits to this website or other websites. Users may opt out of
          personalized advertising by visiting{' '}
          <a
            href="https://www.google.com/settings/ads"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#F1641E] hover:underline"
          >
            Google Ads Settings
          </a>
          , visiting{' '}
          <a
            href="https://www.aboutads.info/choices/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#F1641E] hover:underline"
          >
            aboutads.info
          </a>
          , or updating preferences at any time in{' '}
          <button
            type="button"
            onClick={openModal}
            className="font-medium text-[#F1641E] underline underline-offset-2"
          >
            Cookie Settings
          </button>
          .
        </p>
      </section>

      <section>
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          4. GDPR &amp; CCPA Rights
        </h2>
        <p className="mt-1.5">
          Visitors in the European Economic Area (EEA), the United Kingdom, and California have the
          right to decline non-essential advertising and analytics cookies before they load, request
          information about personal data submitted via our contact form, and request deletion of
          correspondence. To exercise these rights,{' '}
          {isEmailConfigured(SITE_CONFIG.privacyEmail) ? (
            <>
              email{' '}
              <a
                href={`mailto:${SITE_CONFIG.privacyEmail}`}
                className="font-medium text-[#F1641E] hover:underline"
              >
                {SITE_CONFIG.privacyEmail}
              </a>
            </>
          ) : (
            <>
              reach us via our{' '}
              <Link to="/contact" className="font-medium text-[#F1641E] hover:underline">
                Contact page
              </Link>
            </>
          )}
          .
        </p>
      </section>
    </LegalShell>
  );
}

export function TermsOfServicePage() {
  return (
    <LegalShell
      title="Terms of Service"
      description={`Terms governing the use of ${SITE_CONFIG.siteName} calculators, AI listing tools, and educational content.`}
      path="/terms-of-service"
    >
      <section>
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          1. Acceptance of Terms
        </h2>
        <p className="mt-1.5">
          By accessing or using {SITE_CONFIG.siteName}, you agree to these Terms of Service. If you
          do not agree, please discontinue use of the site.
        </p>
      </section>

      <section>
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          2. Informational Estimates Only
        </h2>
        <p className="mt-1.5">
          All fee breakdowns, margin calculations, and pricing recommendations are provided for
          informational and planning purposes only. Marketplace fees, regional taxes, VAT, and
          currency conversion spreads change over time and vary by seller country. You remain solely
          responsible for verifying your final prices and payouts in your official Etsy Shop Manager
          and consulting a qualified accountant for tax obligations.
        </p>
      </section>

      <section>
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          3. Acceptable Use &amp; AI Outputs
        </h2>
        <p className="mt-1.5">
          You agree not to abuse, scrape, circumvent rate limits, or submit unlawful, harassing, or
          infringing text to our AI generators. You are responsible for reviewing AI-generated
          titles, tags, descriptions, shop names, and customer replies before publishing to ensure
          accuracy and compliance with Etsy&rsquo;s Seller Policy and third-party intellectual
          property rights.
        </p>
      </section>

      <section>
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          4. Limitation of Liability
        </h2>
        <p className="mt-1.5">
          {SITE_CONFIG.siteName} is provided &ldquo;as is&rdquo; without warranties of any kind. To
          the maximum extent permitted by law, we are not liable for any business losses, missed
          profits, or listing takedowns resulting from reliance on calculator estimates or AI copy.
        </p>
      </section>
    </LegalShell>
  );
}

export function CookiePolicyPage() {
  const { openModal } = useConsent();

  return (
    <LegalShell
      title="Cookie Policy"
      description={`Details on essential local storage, optional analytics, and Google AdSense cookies on ${SITE_CONFIG.siteName}.`}
      path="/cookie-policy"
    >
      <section>
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          1. How We Use Cookies &amp; Browser Storage
        </h2>
        <p className="mt-1.5">
          We minimize tracking by grouping browser storage and cookies into three clear
          categories:
        </p>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li>
            <strong>Essential Storage:</strong> Remembers your light/dark theme preference, daily
            visitor quota token, and your cookie consent choice.
          </li>
          <li>
            <strong>Advertising Cookies (Optional):</strong> Only activated when you choose
            &ldquo;Accept all&rdquo; or enable Advertising in Cookie Settings. Signals are passed
            via Google Consent Mode v2 (<code>ad_storage</code>, <code>ad_user_data</code>, and{' '}
            <code>ad_personalization</code>) so Google AdSense scripts remain blocked unless
            permitted.
          </li>
          <li>
            <strong>Analytics (Optional):</strong> Only activated with your permission via{' '}
            <code>analytics_storage</code> to measure aggregate page usage without selling personal
            data.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          2. Managing or Withdrawing Consent
        </h2>
        <p className="mt-1.5">
          You can change or withdraw your consent at any moment without affecting access to our
          calculators.
        </p>
        <button
          type="button"
          onClick={openModal}
          className="mt-3 rounded-xl bg-[#F1641E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#d95615]"
        >
          Open Cookie Preferences
        </button>
      </section>
    </LegalShell>
  );
}

export function DisclaimerPage() {
  return (
    <LegalShell
      title="Disclaimer & Trademark Notice"
      description={`Official non-affiliation statement and financial calculation disclaimer for ${SITE_CONFIG.siteName}.`}
      path="/disclaimer"
    >
      <section>
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          1. Not Affiliated With Etsy, Inc.
        </h2>
        <p className="mt-1.5">
          {SITE_CONFIG.siteName} is an independent software and educational toolkit for marketplace
          sellers. We are not affiliated with, endorsed by, sponsored by, or officially connected to
          Etsy, Inc. or any of its subsidiaries. The name &ldquo;Etsy&rdquo; is a registered
          trademark of Etsy, Inc., used strictly in a descriptive nominative capacity to identify
          the marketplace our tools support.
        </p>
      </section>

      <section>
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          2. Fee Schedule Accuracy
        </h2>
        <p className="mt-1.5">
          Fee percentages and fixed transaction amounts shown in our calculators were last reviewed
          on <strong>{ETSY_FEE_METADATA.ratesLastUpdated}</strong>. Because Etsy periodically revises
          regional payment processing rates, Regulatory Operating Fees, and Offsite Ads rules,
          always verify current schedules on{' '}
          <a
            href={ETSY_FEE_METADATA.officialFeesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#F1641E] hover:underline"
          >
            Etsy&rsquo;s official Fees &amp; Payments Policy
          </a>
          .
        </p>
      </section>

      <section>
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          3. No Legal, Tax, or Financial Advice
        </h2>
        <p className="mt-1.5">
          Nothing on {SITE_CONFIG.siteName} constitutes accounting, tax, legal, or trademark
          clearance advice. Questions? Reach us via our{' '}
          <Link to="/contact" className="font-medium text-[#F1641E] hover:underline">
            Contact page
          </Link>
          .
        </p>
      </section>
    </LegalShell>
  );
}
