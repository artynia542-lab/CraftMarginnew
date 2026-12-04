export function StudioIllustration({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustration of pricing ledger cards, profit margin chart, and craft tag cards"
      className={`w-full h-auto ${className}`}
    >
      <rect
        x="12"
        y="16"
        width="396"
        height="228"
        rx="18"
        className="fill-slate-100 stroke-slate-200 dark:fill-slate-900 dark:stroke-slate-800"
        strokeWidth="1.5"
      />
      {/* Ledger card left */}
      <rect
        x="32"
        y="38"
        width="176"
        height="184"
        rx="12"
        className="fill-white stroke-slate-200 dark:fill-slate-950 dark:stroke-slate-800"
        strokeWidth="1.5"
      />
      <rect x="48" y="56" width="84" height="10" rx="4" className="fill-slate-800 dark:fill-slate-200" />
      <rect x="48" y="74" width="128" height="6" rx="3" className="fill-slate-300 dark:fill-slate-700" />
      <line x1="48" y1="96" x2="192" y2="96" className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="1" />
      {/* Mini Bar Chart */}
      <rect x="52" y="152" width="22" height="48" rx="4" className="fill-slate-300 dark:fill-slate-700" />
      <rect x="86" y="132" width="22" height="68" rx="4" className="fill-[#F1641E]" />
      <rect x="120" y="114" width="22" height="86" rx="4" className="fill-emerald-600 dark:fill-emerald-500" />
      <rect x="154" y="140" width="22" height="60" rx="4" className="fill-slate-700 dark:fill-slate-500" />

      {/* Tag & Listing card right */}
      <rect
        x="224"
        y="38"
        width="164"
        height="104"
        rx="12"
        className="fill-white stroke-slate-200 dark:fill-slate-950 dark:stroke-slate-800"
        strokeWidth="1.5"
      />
      <rect x="240" y="54" width="66" height="9" rx="4" className="fill-[#F1641E]" />
      <rect x="240" y="74" width="128" height="7" rx="3" className="fill-slate-300 dark:fill-slate-700" />
      <rect x="240" y="90" width="58" height="18" rx="5" className="fill-slate-100 stroke-slate-200 dark:fill-slate-900 dark:stroke-slate-700" />
      <rect x="306" y="90" width="64" height="18" rx="5" className="fill-slate-100 stroke-slate-200 dark:fill-slate-900 dark:stroke-slate-700" />
      <rect x="240" y="114" width="96" height="14" rx="4" className="fill-slate-100 dark:fill-slate-900" />

      {/* Bottom Right Margin Metric Card */}
      <rect
        x="224"
        y="156"
        width="164"
        height="66"
        rx="12"
        className="fill-[#0F172A] dark:fill-slate-800"
      />
      <rect x="240" y="172" width="70" height="7" rx="3" className="fill-slate-400" />
      <rect x="240" y="188" width="104" height="14" rx="4" className="fill-emerald-400" />
      <circle cx="364" cy="189" r="10" className="fill-[#F1641E]" />
    </svg>
  );
}
