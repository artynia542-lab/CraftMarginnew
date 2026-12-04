import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { ConsentBanner } from './components/ConsentBanner';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ConsentProvider } from './context/ConsentContext';
import { ThemeProvider } from './context/ThemeContext';
import { usePageSEO } from './hooks/usePageSEO';
import { HomePage } from './pages/HomePage';

const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const BlogPage = lazy(() =>
  import('./pages/BlogPage').then((m) => ({ default: m.BlogPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsOfServicePage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.TermsOfServicePage }))
);
const CookiePolicyPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.CookiePolicyPage }))
);
const DisclaimerPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.DisclaimerPage }))
);
const FeeCalculatorPage = lazy(() =>
  import('./pages/tools/FeeCalculatorPage').then((m) => ({ default: m.FeeCalculatorPage }))
);
const PriceCalculatorPage = lazy(() =>
  import('./pages/tools/PriceCalculatorPage').then((m) => ({ default: m.PriceCalculatorPage }))
);
const ProfitCalculatorPage = lazy(() =>
  import('./pages/tools/ProfitCalculatorPage').then((m) => ({ default: m.ProfitCalculatorPage }))
);
const TitleGeneratorPage = lazy(() =>
  import('./pages/tools/TitleGeneratorPage').then((m) => ({ default: m.TitleGeneratorPage }))
);
const TagsGeneratorPage = lazy(() =>
  import('./pages/tools/TagsGeneratorPage').then((m) => ({ default: m.TagsGeneratorPage }))
);
const DescriptionGeneratorPage = lazy(() =>
  import('./pages/tools/DescriptionGeneratorPage').then((m) => ({
    default: m.DescriptionGeneratorPage,
  }))
);
const ShopNameGeneratorPage = lazy(() =>
  import('./pages/tools/ShopNameGeneratorPage').then((m) => ({
    default: m.ShopNameGeneratorPage,
  }))
);
const CustomerReplyGeneratorPage = lazy(() =>
  import('./pages/tools/CustomerReplyGeneratorPage').then((m) => ({
    default: m.CustomerReplyGeneratorPage,
  }))
);
const PinterestGeneratorPage = lazy(() =>
  import('./pages/tools/PinterestGeneratorPage').then((m) => ({
    default: m.PinterestGeneratorPage,
  }))
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function PageFallback() {
  return (
    <div
      aria-live="polite"
      className="mx-auto flex min-h-[60vh] max-w-6xl items-center justify-center px-4 py-16 sm:px-6"
    >
      <div className="flex items-center gap-3 text-sm font-medium text-slate-500 dark:text-slate-400">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-[#F1641E] dark:border-slate-700 dark:border-t-[#F1641E]" />
        <span>Loading tool workspace...</span>
      </div>
    </div>
  );
}

function NotFoundPage() {
  const { pathname } = useLocation();
  usePageSEO({
    title: 'Page Not Found | CraftMargin',
    description:
      'The requested page could not be found. Browse CraftMargin free Etsy calculators and AI listing generators.',
    path: pathname,
    noIndex: true,
  });

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
        Page Not Found
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        The page you requested does not exist. Explore our free Etsy calculators and AI listing
        tools from the home page.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex rounded-xl bg-[#F1641E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#d95615]"
      >
        Return Home
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ConsentProvider>
        <BrowserRouter>
          <ScrollToTop />
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#F1641E] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
          >
            Skip to main content
          </a>
          <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-slate-900 dark:bg-[#0B1120] dark:text-slate-100">
            <Header />
            <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
              <Suspense fallback={<PageFallback />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/tools/etsy-fee-calculator" element={<FeeCalculatorPage />} />
                  <Route path="/tools/etsy-price-calculator" element={<PriceCalculatorPage />} />
                  <Route path="/tools/etsy-profit-calculator" element={<ProfitCalculatorPage />} />
                  <Route path="/tools/ai-title-generator" element={<TitleGeneratorPage />} />
                  <Route path="/tools/ai-tags-generator" element={<TagsGeneratorPage />} />
                  <Route
                    path="/tools/ai-description-generator"
                    element={<DescriptionGeneratorPage />}
                  />
                  <Route
                    path="/tools/ai-shop-name-generator"
                    element={<ShopNameGeneratorPage />}
                  />
                  <Route
                    path="/tools/ai-customer-reply-generator"
                    element={<CustomerReplyGeneratorPage />}
                  />
                  <Route path="/tools/pinterest-generator" element={<PinterestGeneratorPage />} />
                  <Route path="/blog" element={<BlogPage />} />
                  <Route path="/blog/:slug" element={<BlogPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                  <Route path="/terms-of-service" element={<TermsOfServicePage />} />
                  <Route path="/cookie-policy" element={<CookiePolicyPage />} />
                  <Route path="/disclaimer" element={<DisclaimerPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </main>
            <Footer />
            <ConsentBanner />
          </div>
        </BrowserRouter>
      </ConsentProvider>
    </ThemeProvider>
  );
}
