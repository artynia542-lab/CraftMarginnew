import { type FormEvent, useState } from 'react';
import { CheckCircle2, Mail, Send } from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import { ADSENSE_CONFIG } from '../config/adsenseConfig';
import { isEmailConfigured, SITE_CONFIG } from '../config/siteConfig';
import { usePageSEO } from '../hooks/usePageSEO';

export function ContactPage() {
  const hasContactEmail = isEmailConfigured(SITE_CONFIG.contactEmail);
  const hasPrivacyEmail = isEmailConfigured(SITE_CONFIG.privacyEmail);
  usePageSEO({
    title: `Contact ${SITE_CONFIG.siteName} — Support & Fee Update Requests`,
    description: `Get in touch with ${SITE_CONFIG.siteName} to report updated Etsy fee schedules, suggest new seller tools, or ask privacy questions.`,
    path: '/contact',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Contact', path: '/contact' },
    ],
  });

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message, website }),
      });

      const data = (await res.json()) as { ok?: boolean; referenceId?: string; error?: string };
      if (!res.ok) {
        setError(data.error || 'Unable to send your message right now.');
        return;
      }

      setReferenceId(data.referenceId || 'SENT');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setError('Network error while sending message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
        Contact Us
      </h1>
      <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
        Spot a regional fee change, want to request a new seller calculator, or have a privacy
        inquiry? Send us a note using the form below
        {hasContactEmail ? (
          <>
            {' '}
            or email{' '}
            <a
              href={`mailto:${SITE_CONFIG.contactEmail}`}
              className="font-medium text-[#F1641E] hover:underline"
            >
              {SITE_CONFIG.contactEmail}
            </a>
          </>
        ) : null}
        .
      </p>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900/75">
          {referenceId ? (
            <div className="space-y-3 py-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600 dark:text-emerald-400" />
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Message Received
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Thank you for reaching out. Your reference ID is{' '}
                <strong className="font-mono-nums text-slate-900 dark:text-white">
                  {referenceId}
                </strong>
                .
              </p>
              <button
                type="button"
                onClick={() => setReferenceId(null)}
                className="mt-2 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Honeypot field hidden from human users */}
              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Subject *
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  placeholder="e.g., UK Regulatory Fee update or feature feedback"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-shimmer inline-flex items-center gap-2 rounded-xl bg-[#F1641E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#d95615] disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          )}
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/75">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Mail className="h-4 w-4 text-[#F1641E]" />
              <span>Direct Contacts</span>
            </div>
            <dl className="mt-4 space-y-3 text-xs text-slate-600 dark:text-slate-400">
              <div>
                <dt className="font-semibold text-slate-800 dark:text-slate-200">
                  General &amp; Feedback
                </dt>
                <dd className="mt-0.5">
                  {hasContactEmail
                    ? SITE_CONFIG.contactEmail
                    : 'Use the contact form (or set contactEmail in src/config/siteConfig.ts).'}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-800 dark:text-slate-200">
                  Privacy &amp; Data Requests
                </dt>
                <dd className="mt-0.5">
                  {hasPrivacyEmail
                    ? SITE_CONFIG.privacyEmail
                    : 'Select Privacy Inquiry in the form (or set privacyEmail in src/config/siteConfig.ts).'}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>

      <AdSlot slotId={ADSENSE_CONFIG.slots.preFooter} format="horizontal" className="mt-10" />
    </div>
  );
}
