import { SITE_CONFIG } from '../config/siteConfig';

export function BrandLogo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="28" height="28" rx="7" className="fill-[#0F172A] dark:fill-[#F1641E]" />
        <path
          d="M8.5 18.5V9.5L14 14L19.5 9.5V18.5"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="19.5" cy="18.5" r="2" className="fill-[#F1641E] dark:fill-[#0F172A]" />
      </svg>
      <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
        {SITE_CONFIG.siteName}
      </span>
    </span>
  );
}
