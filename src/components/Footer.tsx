import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';
import { isEmailConfigured, SITE_CONFIG } from '../config/siteConfig';
import { TOOLS_CATALOG } from '../data/toolsCatalog';
import { useConsent } from '../context/ConsentContext';

export function Footer() {
  const { openModal } = useConsent();
  const calculators = TOOLS_CATALOG.filter((t) => t.category === 'calculator');
  const aiTools = TOOLS_CATALOG.filter((t) => t.category === 'ai');
  const hasContactEmail = isEmailConfigured(SITE_CONFIG.contactEmail);

  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#080D1A]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="inline-block">
              <BrandLogo />
            </Link>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Free pricing calculators and listing workflow utilities built for independent makers,
              vintage curators, and digital shop owners.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500">
              {hasContactEmail ? (
                <>
                  Contact:{' '}
                  <a
                    href={`mailto:${SITE_CONFIG.contactEmail}`}
                    className="underline decoration-slate-300 underline-offset-2 hover:text-slate-800 dark:decoration-slate-700 dark:hover:text-slate-300"
                  >
                    {SITE_CONFIG.contactEmail}
                  </a>
                </>
              ) : (
                <Link
                  to="/contact"
                  className="underline decoration-slate-300 underline-offset-2 hover:text-slate-800 dark:decoration-slate-700 dark:hover:text-slate-300"
                >
                  Contact Support Form
                </Link>
              )}
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Calculators
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {calculators.map((tool) => (
                <li key={tool.id}>
                  <Link
                    to={tool.path}
                    className="transition-colors hover:text-slate-950 dark:hover:text-white"
                  >
                    {tool.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/blog"
                  className="transition-colors hover:text-slate-950 dark:hover:text-white"
                >
                  Seller Article Outlines
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              AI Listing Tools
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {aiTools.map((tool) => (
                <li key={tool.id}>
                  <Link
                    to={tool.path}
                    className="transition-colors hover:text-slate-950 dark:hover:text-white"
                  >
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Company &amp; Policies
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link
                  to="/about"
                  className="transition-colors hover:text-slate-950 dark:hover:text-white"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="transition-colors hover:text-slate-950 dark:hover:text-white"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy-policy"
                  className="transition-colors hover:text-slate-950 dark:hover:text-white"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/terms-of-service"
                  className="transition-colors hover:text-slate-950 dark:hover:text-white"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  to="/cookie-policy"
                  className="transition-colors hover:text-slate-950 dark:hover:text-white"
                >
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/disclaimer"
                  className="transition-colors hover:text-slate-950 dark:hover:text-white"
                >
                  Disclaimer
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openModal}
                  className="text-left underline decoration-slate-300 underline-offset-2 transition-colors hover:text-slate-950 dark:decoration-slate-700 dark:hover:text-white"
                >
                  Cookie Settings
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6 text-xs leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <p>
            <strong>Trademark &amp; Independence Notice:</strong> {SITE_CONFIG.siteName} is an
            independent educational and pricing resource and is not affiliated with, endorsed by, or
            sponsored by Etsy, Inc. The term &ldquo;Etsy&rdquo; is a trademark of Etsy, Inc. All
            calculations and AI suggestions are estimates for seller review.
          </p>
          <p className="mt-2">
            &copy; {new Date().getFullYear()} {SITE_CONFIG.siteName} ({SITE_CONFIG.domain}). All
            rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
