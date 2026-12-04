import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, Moon, Sun, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { TOOLS_CATALOG } from '../data/toolsCatalog';
import { useTheme } from '../context/ThemeContext';

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setMegaOpen(false);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMegaOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const calculators = TOOLS_CATALOG.filter((t) => t.category === 'calculator');
  const aiTools = TOOLS_CATALOG.filter((t) => t.category === 'ai');

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-[#FAF9F6]/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0B1120]/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        {/* Zone 1: Single-element Brand Wordmark */}
        <Link
          to="/"
          aria-label="CraftMargin Home"
          className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F1641E]"
        >
          <BrandLogo />
        </Link>

        {/* Zone 2: Clean single-line navigation links + Mega-menu */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setMegaOpen((o) => !o)}
              aria-expanded={megaOpen}
              aria-haspopup="true"
              className="inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-sm font-medium text-slate-700 transition-colors hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F1641E] whitespace-nowrap shrink-0 dark:text-slate-300 dark:hover:text-white"
            >
              <span>All Tools</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-150 ${
                  megaOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {megaOpen && (
              <div className="absolute left-1/2 top-full mt-3 w-[640px] -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="mb-3 text-xs font-semibold tracking-wide text-slate-400 dark:text-slate-500">
                      Financial Calculators
                    </p>
                    <ul className="space-y-1.5">
                      {calculators.map((tool) => (
                        <li key={tool.id}>
                          <Link
                            to={tool.path}
                            className="block rounded-lg p-2 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">
                              {tool.name}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                              {tool.tagline}
                            </p>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="mb-3 text-xs font-semibold tracking-wide text-slate-400 dark:text-slate-500">
                      AI Listing &amp; Growth Studio
                    </p>
                    <ul className="space-y-1.5">
                      {aiTools.map((tool) => (
                        <li key={tool.id}>
                          <Link
                            to={tool.path}
                            className="block rounded-lg p-2 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">
                              {tool.shortName}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                              {tool.categoryLabel}
                            </p>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link
            to="/tools/etsy-price-calculator"
            className="text-sm font-medium text-slate-700 transition-colors hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:text-slate-300 dark:hover:text-white"
          >
            Pricing
          </Link>
          <Link
            to="/tools/ai-tags-generator"
            className="text-sm font-medium text-slate-700 transition-colors hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:text-slate-300 dark:hover:text-white"
          >
            13-Tag AI
          </Link>
          <Link
            to="/blog"
            className="text-sm font-medium text-slate-700 transition-colors hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:text-slate-300 dark:hover:text-white"
          >
            Seller Guides
          </Link>
          <Link
            to="/about"
            className="text-sm font-medium text-slate-700 transition-colors hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:text-slate-300 dark:hover:text-white"
          >
            About
          </Link>
        </nav>

        {/* Zone 3: Theme Toggle + Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            to="/tools/etsy-fee-calculator"
            className="btn-shimmer hidden rounded-lg bg-[#F1641E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#d95615] whitespace-nowrap shrink-0 sm:inline-flex"
          >
            Fee Calculator
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 md:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden dark:border-slate-800 dark:bg-slate-950">
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-semibold text-slate-400 dark:text-slate-500">
                Calculators
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {calculators.map((tool) => (
                  <Link
                    key={tool.id}
                    to={tool.path}
                    className="rounded-lg px-2.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
                  >
                    {tool.name}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-slate-400 dark:text-slate-500">
                AI Listing Studio
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {aiTools.map((tool) => (
                  <Link
                    key={tool.id}
                    to={tool.path}
                    className="rounded-lg px-2.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
                  >
                    {tool.name}
                  </Link>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-4 border-t border-slate-200 pt-3 text-sm font-medium text-slate-700 dark:border-slate-800 dark:text-slate-300">
              <Link to="/blog">Guides</Link>
              <Link to="/about">About</Link>
              <Link to="/contact">Contact</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
