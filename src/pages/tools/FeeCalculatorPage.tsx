import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { RotateCcw } from 'lucide-react';
import { AnimatedNumber } from '../../components/AnimatedNumber';
import { ToolPageShell } from '../../components/ToolPageShell';
import {
  calculateEtsyFees,
  ETSY_FEE_METADATA,
  formatCurrency,
  OFFSITE_ADS_RATES,
  REGION_FEE_PROFILES,
  type CurrencyCode,
  type OffsiteAdsTier,
} from '../../config/etsyFeesConfig';
import { getToolById } from '../../data/toolsCatalog';

export function FeeCalculatorPage() {
  const tool = getToolById('fee-calculator')!;

  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [itemPrice, setItemPrice] = useState<string>('38');
  const [shippingCharged, setShippingCharged] = useState<string>('6');
  const [shippingCost, setShippingCost] = useState<string>('5.25');
  const [itemCost, setItemCost] = useState<string>('11.50');
  const [quantity, setQuantity] = useState<string>('1');
  const [offsiteAds, setOffsiteAds] = useState<OffsiteAdsTier>('off');
  const [includeRegulatory, setIncludeRegulatory] = useState<boolean>(false);

  const profile = REGION_FEE_PROFILES[currency];

  const handleCurrencyChange = (next: CurrencyCode) => {
    setCurrency(next);
    setIncludeRegulatory(REGION_FEE_PROFILES[next].defaultRegulatoryRate > 0);
  };

  const resetDefaults = () => {
    setCurrency('USD');
    setItemPrice('38');
    setShippingCharged('6');
    setShippingCost('5.25');
    setItemCost('11.50');
    setQuantity('1');
    setOffsiteAds('off');
    setIncludeRegulatory(false);
  };

  const result = useMemo(
    () =>
      calculateEtsyFees({
        itemPrice: Number(itemPrice) || 0,
        shippingCharged: Number(shippingCharged) || 0,
        shippingCost: Number(shippingCost) || 0,
        itemCost: Number(itemCost) || 0,
        quantity: Math.max(1, Number(quantity) || 1),
        offsiteAds,
        currency,
        includeRegulatoryFee: includeRegulatory,
      }),
    [itemPrice, shippingCharged, shippingCost, itemCost, quantity, offsiteAds, currency, includeRegulatory]
  );

  const pieData = useMemo(() => {
    const items = [
      { name: 'Net Profit', value: Math.max(0, result.netProfit), color: '#16A34A' },
      { name: 'Etsy Fees', value: Math.max(0, result.totalEtsyFees), color: '#F1641E' },
      { name: 'Item & Shipping Cost', value: Math.max(0, result.totalSellerCosts), color: '#334155' },
    ];
    return items.filter((item) => item.value > 0);
  }, [result]);

  const feeBars = useMemo(
    () => [
      { label: 'Listing', amount: Number(result.listingFee.toFixed(2)) },
      { label: 'Transaction', amount: Number(result.transactionFee.toFixed(2)) },
      { label: 'Payment', amount: Number(result.paymentProcessingFee.toFixed(2)) },
      ...(result.offsiteAdsFee > 0
        ? [{ label: 'Offsite Ads', amount: Number(result.offsiteAdsFee.toFixed(2)) }]
        : []),
      ...(result.regulatoryFee > 0
        ? [{ label: 'Regulatory', amount: Number(result.regulatoryFee.toFixed(2)) }]
        : []),
    ],
    [result]
  );

  const isLoss = result.netProfit < 0;

  return (
    <ToolPageShell tool={tool} showRateBanner>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {/* Left: Form Inputs */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Order &amp; Cost Inputs
            </h2>
            <button
              type="button"
              onClick={resetDefaults}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="fee-currency"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Seller Currency &amp; Region
              </label>
              <select
                id="fee-currency"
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
                htmlFor="fee-quantity"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Quantity Ordered
              </label>
              <input
                id="fee-quantity"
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
                htmlFor="fee-item-price"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Item Price ({profile.symbol})
              </label>
              <input
                id="fee-item-price"
                type="number"
                min="0"
                step="0.01"
                value={itemPrice}
                onChange={(e) => setItemPrice(e.target.value)}
                className="font-mono-nums w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="fee-shipping-charged"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Shipping Charged ({profile.symbol})
              </label>
              <input
                id="fee-shipping-charged"
                type="number"
                min="0"
                step="0.01"
                value={shippingCharged}
                onChange={(e) => setShippingCharged(e.target.value)}
                className="font-mono-nums w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="fee-item-cost"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Item Cost / COGS per Unit ({profile.symbol})
              </label>
              <input
                id="fee-item-cost"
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
                htmlFor="fee-shipping-cost"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Your Actual Shipping Cost ({profile.symbol})
              </label>
              <input
                id="fee-shipping-cost"
                type="number"
                min="0"
                step="0.01"
                value={shippingCost}
                onChange={(e) => setShippingCost(e.target.value)}
                className="font-mono-nums w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#F1641E] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="fee-offsite-ads"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Offsite Ads Attribution
            </label>
            <select
              id="fee-offsite-ads"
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

        {/* Right: Results Summary + Breakdown */}
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Net Profit</p>
              <p
                className={`mt-1 text-2xl font-bold ${
                  isLoss
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                <AnimatedNumber value={result.netProfit} prefix={profile.symbol} />
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {isLoss ? 'Net Loss on Order' : 'Positive Margin'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Profit Margin</p>
              <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                <AnimatedNumber value={result.profitMarginPct} decimals={1} suffix="%" />
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Effective Fees: <span className="font-mono-nums">{result.effectiveFeeRatePct.toFixed(1)}%</span>
              </p>
            </div>
          </div>

          {/* Line-by-Line Breakdown Table */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="border-b border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:text-slate-300">
              Fee &amp; Cost Breakdown
            </div>
            <dl className="divide-y divide-slate-100 text-sm dark:divide-slate-800/70">
              <div className="flex items-center justify-between px-4 py-2.5">
                <dt className="text-slate-600 dark:text-slate-400">Gross Revenue (Item + Shipping)</dt>
                <dd className="font-mono-nums font-semibold text-slate-900 dark:text-white">
                  {formatCurrency(result.grossRevenue, currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <dt className="text-slate-600 dark:text-slate-400">
                  Listing Fee ({quantity || 1} × {formatCurrency(profile.listingFeePerUnit, currency)})
                </dt>
                <dd className="font-mono-nums text-slate-800 dark:text-slate-200">
                  -{formatCurrency(result.listingFee, currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <dt className="text-slate-600 dark:text-slate-400">
                  Transaction Fee ({(profile.transactionFeeRate * 100).toFixed(1)}%)
                </dt>
                <dd className="font-mono-nums text-slate-800 dark:text-slate-200">
                  -{formatCurrency(result.transactionFee, currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <dt className="text-slate-600 dark:text-slate-400">
                  Payment Processing ({(profile.paymentProcessingRate * 100).toFixed(1)}% +{' '}
                  {formatCurrency(profile.paymentProcessingFixed, currency)})
                </dt>
                <dd className="font-mono-nums text-slate-800 dark:text-slate-200">
                  -{formatCurrency(result.paymentProcessingFee, currency)}
                </dd>
              </div>
              {result.offsiteAdsFee > 0 && (
                <div className="flex items-center justify-between px-4 py-2.5">
                  <dt className="text-slate-600 dark:text-slate-400">
                    Offsite Ads Fee ({(OFFSITE_ADS_RATES[offsiteAds].rate * 100).toFixed(0)}%)
                  </dt>
                  <dd className="font-mono-nums text-[#F1641E]">
                    -{formatCurrency(result.offsiteAdsFee, currency)}
                  </dd>
                </div>
              )}
              {result.regulatoryFee > 0 && (
                <div className="flex items-center justify-between px-4 py-2.5">
                  <dt className="text-slate-600 dark:text-slate-400">
                    Regulatory Operating Fee
                  </dt>
                  <dd className="font-mono-nums text-slate-800 dark:text-slate-200">
                    -{formatCurrency(result.regulatoryFee, currency)}
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between bg-slate-50 px-4 py-2.5 font-semibold dark:bg-slate-950/50">
                <dt className="text-slate-900 dark:text-white">Total Etsy Fees</dt>
                <dd className="font-mono-nums text-[#F1641E]">
                  -{formatCurrency(result.totalEtsyFees, currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <dt className="text-slate-600 dark:text-slate-400">
                  Seller Costs (COGS + Postage)
                </dt>
                <dd className="font-mono-nums text-slate-800 dark:text-slate-200">
                  -{formatCurrency(result.totalSellerCosts, currency)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="mt-8 grid grid-cols-1 gap-6 border-t border-slate-200 pt-6 md:grid-cols-2 dark:border-slate-800">
        <div>
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Revenue Allocation
          </h3>
          <div className="mt-2 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={78}
                  paddingAngle={2}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value ?? 0), currency)}
                  labelStyle={{ color: '#0f172a', fontWeight: 600 }}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    color: '#0f172a',
                    borderRadius: '10px',
                    fontSize: '12px',
                    border: '1px solid #e2e8f0',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-1 flex flex-wrap justify-center gap-4 text-xs text-slate-600 dark:text-slate-400">
            {pieData.map((item) => (
              <span key={item.name} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-xs"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <span>{item.name}</span>
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Etsy Fee Components ({profile.code})
          </h3>
          <div className="mt-2 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={feeBars} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value ?? 0), currency)}
                  labelStyle={{ color: '#0f172a', fontWeight: 600 }}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    color: '#0f172a',
                    borderRadius: '10px',
                    fontSize: '12px',
                    border: '1px solid #e2e8f0',
                  }}
                />
                <Bar dataKey="amount" fill="#F1641E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <p className="mt-5 text-xs text-slate-500 dark:text-slate-400">
        {profile.regulatoryNote} {ETSY_FEE_METADATA.notes}
      </p>
    </ToolPageShell>
  );
}
