import { useMemo, useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertTriangle } from 'lucide-react';
import { AnimatedNumber } from '../../components/AnimatedNumber';
import { ToolPageShell } from '../../components/ToolPageShell';
import {
  calculateEtsyFees,
  calculateRecommendedPrice,
  formatCurrency,
  OFFSITE_ADS_RATES,
  REGION_FEE_PROFILES,
  type CurrencyCode,
  type OffsiteAdsTier,
} from '../../config/etsyFeesConfig';
import { getToolById } from '../../data/toolsCatalog';

export function PriceCalculatorPage() {
  const tool = getToolById('price-calculator')!;

  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [itemCost, setItemCost] = useState<string>('12.00');
  const [packagingCost, setPackagingCost] = useState<string>('1.50');
  const [shippingCost, setShippingCost] = useState<string>('5.50');
  const [shippingCharged, setShippingCharged] = useState<string>('0');
  const [quantity, setQuantity] = useState<string>('1');
  const [targetMode, setTargetMode] = useState<'margin_percent' | 'profit_amount'>('margin_percent');
  const [targetValue, setTargetValue] = useState<string>('35');
  const [offsiteAds, setOffsiteAds] = useState<OffsiteAdsTier>('off');
  const [includeRegulatory, setIncludeRegulatory] = useState<boolean>(false);

  const profile = REGION_FEE_PROFILES[currency];

  const handleCurrencyChange = (next: CurrencyCode) => {
    setCurrency(next);
    setIncludeRegulatory(REGION_FEE_PROFILES[next].defaultRegulatoryRate > 0);
  };

  const result = useMemo(
    () =>
      calculateRecommendedPrice({
        itemCost: Number(itemCost) || 0,
        packagingCost: Number(packagingCost) || 0,
        shippingCost: Number(shippingCost) || 0,
        shippingCharged: Number(shippingCharged) || 0,
        quantity: Math.max(1, Number(quantity) || 1),
        targetMode,
        targetValue: Number(targetValue) || 0,
        offsiteAds,
        currency,
        includeRegulatoryFee: includeRegulatory,
      }),
    [
      itemCost,
      packagingCost,
      shippingCost,
      shippingCharged,
      quantity,
      targetMode,
      targetValue,
      offsiteAds,
      currency,
      includeRegulatory,
    ]
  );

  const scenarios = useMemo(() => {
    if (!result.feasible) return [];
    const multipliers = [
      { label: '-10% Discount', factor: 0.9 },
      { label: 'Recommended', factor: 1.0 },
      { label: '+10% Premium', factor: 1.1 },
      { label: '+20% Boutique', factor: 1.2 },
    ];
    return multipliers.map((m) => {
      const unitPrice = result.recommendedUnitPrice * m.factor;
      const calc = calculateEtsyFees({
        itemPrice: unitPrice,
        shippingCharged: Number(shippingCharged) || 0,
        shippingCost: (Number(shippingCost) || 0) + (Number(packagingCost) || 0),
        itemCost: Number(itemCost) || 0,
        quantity: Math.max(1, Number(quantity) || 1),
        offsiteAds,
        currency,
        includeRegulatoryFee: includeRegulatory,
      });
      return {
        label: m.label,
        unitPrice: Number(unitPrice.toFixed(2)),
        profit: Number(calc.netProfit.toFixed(2)),
        margin: Number(calc.profitMarginPct.toFixed(1)),
      };
    });
  }, [
    result,
    shippingCharged,
    shippingCost,
    packagingCost,
    itemCost,
    quantity,
    offsiteAds,
    currency,
    includeRegulatory,
  ]);

  return (
    <ToolPageShell tool={tool} showRateBanner>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {/* Left: Reverse Pricing Inputs */}
        <div className="space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Costs &amp; Target Goal
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="price-currency"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Currency &amp; Region
              </label>
              <select
                id="price-currency"
                value={currency}
                onChange={(e) => handleCurrencyChange(e.target.value as CurrencyCode)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {Object.values(REGION_FEE_PROFILES).map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="price-qty"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Units in Order
              </label>
              <input
                id="price-qty"
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="font-mono-nums w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="price-item-cost"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Material &amp; Labor Cost / Unit ({profile.symbol})
              </label>
              <input
                id="price-item-cost"
                type="number"
                min="0"
                step="0.01"
                value={itemCost}
                onChange={(e) => setItemCost(e.target.value)}
                className="font-mono-nums w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="price-packaging"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Packaging Cost / Order ({profile.symbol})
              </label>
              <input
                id="price-packaging"
                type="number"
                min="0"
                step="0.01"
                value={packagingCost}
                onChange={(e) => setPackagingCost(e.target.value)}
                className="font-mono-nums w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="price-ship-cost"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Your Postage Cost ({profile.symbol})
              </label>
              <input
                id="price-ship-cost"
                type="number"
                min="0"
                step="0.01"
                value={shippingCost}
                onChange={(e) => setShippingCost(e.target.value)}
                className="font-mono-nums w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="price-ship-charged"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Shipping Charged ({profile.symbol})
                </label>
                <button
                  type="button"
                  onClick={() => setShippingCharged('0')}
                  className="text-[11px] font-medium text-[#F1641E] hover:underline"
                >
                  Free Shipping ($0)
                </button>
              </div>
              <input
                id="price-ship-charged"
                type="number"
                min="0"
                step="0.01"
                value={shippingCharged}
                onChange={(e) => setShippingCharged(e.target.value)}
                className="font-mono-nums w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          {/* Target Profit or Margin Selector */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/50">
            <div className="mb-3 flex items-center gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => {
                  setTargetMode('margin_percent');
                  setTargetValue('35');
                }}
                className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  targetMode === 'margin_percent'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Target Margin (%)
              </button>
              <button
                type="button"
                onClick={() => {
                  setTargetMode('profit_amount');
                  setTargetValue('15');
                }}
                className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  targetMode === 'profit_amount'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Target Profit ({profile.symbol})
              </button>
            </div>

            <label
              htmlFor="price-target-val"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {targetMode === 'margin_percent'
                ? 'Desired Net Profit Margin (%)'
                : `Desired Net Profit per Order (${profile.symbol})`}
            </label>
            <input
              id="price-target-val"
              type="number"
              min="0"
              step="0.5"
              value={targetValue}
              onChange={(e) => setTargetValue(e.target.value)}
              className="font-mono-nums w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="price-offsite"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Include Offsite Ads Buffer
            </label>
            <select
              id="price-offsite"
              value={offsiteAds}
              onChange={(e) => setOffsiteAds(e.target.value as OffsiteAdsTier)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {Object.entries(OFFSITE_ADS_RATES).map(([key, cfg]) => (
                <option key={key} value={key}>
                  {cfg.label}
                </option>
              ))}
            </select>
          </div>

          {profile.defaultRegulatoryRate > 0 && (
            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
              <input
                type="checkbox"
                checked={includeRegulatory}
                onChange={(e) => setIncludeRegulatory(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-[#F1641E]"
              />
              <span>
                Include regional Regulatory Operating Fee (
                {(profile.defaultRegulatoryRate * 100).toFixed(2)}%)
              </span>
            </label>
          )}
        </div>

        {/* Right: Recommended Price & Verified Breakdown */}
        <div className="space-y-5">
          {!result.feasible ? (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                <div>
                  <p className="font-semibold">Target margin exceeds mathematical cap</p>
                  <p className="mt-1 leading-relaxed">{result.errorMessage}</p>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="rounded-2xl bg-[#0F172A] p-6 text-white dark:bg-slate-950 dark:ring-1 dark:ring-slate-800">
                <p className="text-xs font-medium text-slate-300">
                  Recommended Etsy Unit Listing Price
                </p>
                <p className="mt-2 text-4xl font-bold tracking-tight">
                  <AnimatedNumber value={result.recommendedUnitPrice} prefix={profile.symbol} />
                </p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300">
                  <span>
                    Net Profit:{' '}
                    <strong className="font-mono-nums text-emerald-400">
                      {formatCurrency(result.breakdown.netProfit, currency)}
                    </strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Verified Margin:{' '}
                    <strong className="font-mono-nums text-white">
                      {result.breakdown.profitMarginPct.toFixed(1)}%
                    </strong>
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="border-b border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:text-slate-300">
                  Verified Reverse Breakdown
                </div>
                <dl className="divide-y divide-slate-100 text-sm dark:divide-slate-800/70">
                  <div className="flex justify-between px-4 py-2.5">
                    <dt className="text-slate-600 dark:text-slate-400">Order Gross Total</dt>
                    <dd className="font-mono-nums font-semibold text-slate-900 dark:text-white">
                      {formatCurrency(result.breakdown.grossRevenue, currency)}
                    </dd>
                  </div>
                  <div className="flex justify-between px-4 py-2.5">
                    <dt className="text-slate-600 dark:text-slate-400">Total Etsy Fees</dt>
                    <dd className="font-mono-nums text-[#F1641E]">
                      -{formatCurrency(result.breakdown.totalEtsyFees, currency)}
                    </dd>
                  </div>
                  <div className="flex justify-between px-4 py-2.5">
                    <dt className="text-slate-600 dark:text-slate-400">
                      Item + Packaging + Postage
                    </dt>
                    <dd className="font-mono-nums text-slate-800 dark:text-slate-200">
                      -{formatCurrency(result.breakdown.totalSellerCosts, currency)}
                    </dd>
                  </div>
                  <div className="flex justify-between bg-slate-50 px-4 py-2.5 font-semibold dark:bg-slate-950/50">
                    <dt className="text-slate-900 dark:text-white">Net Profit Kept</dt>
                    <dd className="font-mono-nums text-emerald-700 dark:text-emerald-400">
                      {formatCurrency(result.breakdown.netProfit, currency)}
                    </dd>
                  </div>
                </dl>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Pricing Scenarios Comparison */}
      {scenarios.length > 0 && (
        <div className="mt-8 border-t border-slate-200 pt-6 dark:border-slate-800">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Price Sensitivity Comparison (Net Profit vs. Price Point)
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scenarios} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    formatter={(val) => formatCurrency(Number(val ?? 0), currency)}
                    labelStyle={{ color: '#0f172a', fontWeight: 600 }}
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      color: '#0f172a',
                      borderRadius: '10px',
                      fontSize: '12px',
                      border: '1px solid #e2e8f0',
                    }}
                  />
                  <Bar dataKey="profit" name="Net Profit" fill="#16A34A" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                  <tr>
                    <th className="px-3 py-2.5 font-semibold">Scenario</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Unit Price</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Net Profit</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Margin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {scenarios.map((row) => (
                    <tr
                      key={row.label}
                      className={
                        row.label === 'Recommended' ? 'bg-[#F1641E]/5 font-semibold' : ''
                      }
                    >
                      <td className="px-3 py-2.5 text-slate-900 dark:text-white">{row.label}</td>
                      <td className="font-mono-nums px-3 py-2.5 text-right text-slate-800 dark:text-slate-200">
                        {formatCurrency(row.unitPrice, currency)}
                      </td>
                      <td className="font-mono-nums px-3 py-2.5 text-right text-emerald-700 dark:text-emerald-400">
                        {formatCurrency(row.profit, currency)}
                      </td>
                      <td className="font-mono-nums px-3 py-2.5 text-right text-slate-700 dark:text-slate-300">
                        {row.margin}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </ToolPageShell>
  );
}
