import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, Plus, Trash2 } from 'lucide-react';
import { AnimatedNumber } from '../../components/AnimatedNumber';
import { ToolPageShell } from '../../components/ToolPageShell';
import {
  calculateEtsyFees,
  formatCurrency,
  REGION_FEE_PROFILES,
  type CurrencyCode,
  type OffsiteAdsTier,
} from '../../config/etsyFeesConfig';
import { getToolById } from '../../data/toolsCatalog';

interface CatalogRow {
  id: string;
  name: string;
  itemPrice: string;
  shippingCharged: string;
  shippingCost: string;
  itemCost: string;
  monthlyUnits: string;
  offsiteAds: OffsiteAdsTier;
}

const INITIAL_ROWS: CatalogRow[] = [
  {
    id: 'row-1',
    name: 'Stoneware Mug',
    itemPrice: '36',
    shippingCharged: '6',
    shippingCost: '5.50',
    itemCost: '9.50',
    monthlyUnits: '24',
    offsiteAds: 'off',
  },
  {
    id: 'row-2',
    name: 'Linen Kitchen Apron',
    itemPrice: '48',
    shippingCharged: '0',
    shippingCost: '4.75',
    itemCost: '15.00',
    monthlyUnits: '14',
    offsiteAds: 'standard_15',
  },
  {
    id: 'row-3',
    name: 'Botanical Art Print 8x10',
    itemPrice: '22',
    shippingCharged: '4.50',
    shippingCost: '3.80',
    itemCost: '3.20',
    monthlyUnits: '40',
    offsiteAds: 'off',
  },
];

function escapeCsvCell(val: string | number): string {
  const str = String(val);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function ProfitCalculatorPage() {
  const tool = getToolById('profit-calculator')!;
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [rows, setRows] = useState<CatalogRow[]>(INITIAL_ROWS);
  const profile = REGION_FEE_PROFILES[currency];

  const computedRows = useMemo(() => {
    return rows.map((row) => {
      const units = Math.max(0, Math.floor(Number(row.monthlyUnits) || 0));
      const perUnit = calculateEtsyFees({
        itemPrice: Number(row.itemPrice) || 0,
        shippingCharged: Number(row.shippingCharged) || 0,
        shippingCost: Number(row.shippingCost) || 0,
        itemCost: Number(row.itemCost) || 0,
        quantity: 1,
        offsiteAds: row.offsiteAds,
        currency,
        includeRegulatoryFee: profile.defaultRegulatoryRate > 0,
      });

      const monthlyRevenue = perUnit.grossRevenue * units;
      const monthlyFees = perUnit.totalEtsyFees * units;
      const monthlyCosts = perUnit.totalSellerCosts * units;
      const monthlyProfit = perUnit.netProfit * units;

      return {
        ...row,
        units,
        monthlyRevenue,
        monthlyFees,
        monthlyCosts,
        monthlyProfit,
        marginPct: perUnit.profitMarginPct,
      };
    });
  }, [rows, currency, profile.defaultRegulatoryRate]);

  const totals = useMemo(() => {
    const revenue = computedRows.reduce((s, r) => s + r.monthlyRevenue, 0);
    const fees = computedRows.reduce((s, r) => s + r.monthlyFees, 0);
    const costs = computedRows.reduce((s, r) => s + r.monthlyCosts, 0);
    const profit = computedRows.reduce((s, r) => s + r.monthlyProfit, 0);
    const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
    return { revenue, fees, costs, profit, margin };
  }, [computedRows]);

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `row-${Date.now()}`,
        name: `Product ${prev.length + 1}`,
        itemPrice: '28',
        shippingCharged: '5',
        shippingCost: '4.50',
        itemCost: '8.00',
        monthlyUnits: '10',
        offsiteAds: 'off',
      },
    ]);
  };

  const updateRow = <K extends keyof CatalogRow>(id: string, key: K, value: CatalogRow[K]) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
  };

  const removeRow = (id: string) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const handleExportCsv = () => {
    const headers = [
      'Product Name',
      'Currency',
      'Item Price',
      'Shipping Charged',
      'Actual Shipping Cost',
      'Item COGS',
      'Monthly Units',
      'Offsite Ads',
      'Monthly Gross Revenue',
      'Monthly Etsy Fees',
      'Monthly Seller Costs',
      'Monthly Net Profit',
      'Profit Margin %',
    ];

    const lines = [
      headers.map(escapeCsvCell).join(','),
      ...computedRows.map((r) =>
        [
          r.name,
          currency,
          Number(r.itemPrice || 0).toFixed(2),
          Number(r.shippingCharged || 0).toFixed(2),
          Number(r.shippingCost || 0).toFixed(2),
          Number(r.itemCost || 0).toFixed(2),
          r.units,
          r.offsiteAds,
          r.monthlyRevenue.toFixed(2),
          r.monthlyFees.toFixed(2),
          r.monthlyCosts.toFixed(2),
          r.monthlyProfit.toFixed(2),
          `${r.marginPct.toFixed(1)}%`,
        ]
          .map(escapeCsvCell)
          .join(',')
      ),
      [
        'TOTAL',
        currency,
        '',
        '',
        '',
        '',
        computedRows.reduce((s, r) => s + r.units, 0),
        '',
        totals.revenue.toFixed(2),
        totals.fees.toFixed(2),
        totals.costs.toFixed(2),
        totals.profit.toFixed(2),
        `${totals.margin.toFixed(1)}%`,
      ]
        .map(escapeCsvCell)
        .join(','),
    ];

    const csvBlob = new Blob(['\uFEFF' + lines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(csvBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `etsy-profit-estimate-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const chartData = computedRows.map((r) => ({
    name: r.name.length > 14 ? r.name.slice(0, 13) + '…' : r.name,
    Revenue: Number(r.monthlyRevenue.toFixed(2)),
    Fees: Number(r.monthlyFees.toFixed(2)),
    Profit: Number(r.monthlyProfit.toFixed(2)),
  }));

  return (
    <ToolPageShell tool={tool} showRateBanner>
      {/* Top Bar Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <label
            htmlFor="profit-currency"
            className="text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Currency:
          </label>
          <select
            id="profit-currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            {Object.values(REGION_FEE_PROFILES).map((p) => (
              <option key={p.code} value={p.code}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={addRow}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Product</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="btn-shimmer inline-flex items-center gap-1.5 rounded-lg bg-[#F1641E] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#d95615] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Portfolio KPI Summary Strip */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Monthly Revenue
          </p>
          <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
            <AnimatedNumber value={totals.revenue} prefix={profile.symbol} />
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Total Etsy Fees
          </p>
          <p className="mt-1 text-lg font-bold text-[#F1641E]">
            <AnimatedNumber value={totals.fees} prefix={profile.symbol} />
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Monthly Net Profit
          </p>
          <p className="mt-1 text-lg font-bold text-emerald-700 dark:text-emerald-400">
            <AnimatedNumber value={totals.profit} prefix={profile.symbol} />
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Avg. Net Margin
          </p>
          <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
            <AnimatedNumber value={totals.margin} decimals={1} suffix="%" />
          </p>
        </div>
      </div>

      {/* Editable Multi-SKU Ledger */}
      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
            <tr>
              <th className="px-3 py-2.5 font-semibold">Product / SKU</th>
              <th className="px-2 py-2.5 font-semibold">Price</th>
              <th className="px-2 py-2.5 font-semibold">Ship Charged</th>
              <th className="px-2 py-2.5 font-semibold">Ship Cost</th>
              <th className="px-2 py-2.5 font-semibold">Item Cost</th>
              <th className="px-2 py-2.5 font-semibold">Units/Mo</th>
              <th className="px-2 py-2.5 font-semibold">Offsite Ads</th>
              <th className="px-3 py-2.5 text-right font-semibold">Mo. Profit</th>
              <th className="px-2 py-2.5 text-right font-semibold">Margin</th>
              <th className="px-2 py-2.5" aria-label="Remove row" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {computedRows.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                <td className="px-3 py-2">
                  <input
                    type="text"
                    aria-label="Product name"
                    value={row.name}
                    onChange={(e) => updateRow(row.id, 'name', e.target.value)}
                    className="w-36 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </td>
                <td className="px-2 py-2">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    aria-label="Price"
                    value={row.itemPrice}
                    onChange={(e) => updateRow(row.id, 'itemPrice', e.target.value)}
                    className="font-mono-nums w-16 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </td>
                <td className="px-2 py-2">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    aria-label="Shipping charged"
                    value={row.shippingCharged}
                    onChange={(e) => updateRow(row.id, 'shippingCharged', e.target.value)}
                    className="font-mono-nums w-16 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </td>
                <td className="px-2 py-2">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    aria-label="Shipping cost"
                    value={row.shippingCost}
                    onChange={(e) => updateRow(row.id, 'shippingCost', e.target.value)}
                    className="font-mono-nums w-16 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </td>
                <td className="px-2 py-2">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    aria-label="Item cost"
                    value={row.itemCost}
                    onChange={(e) => updateRow(row.id, 'itemCost', e.target.value)}
                    className="font-mono-nums w-16 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </td>
                <td className="px-2 py-2">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    aria-label="Monthly units"
                    value={row.monthlyUnits}
                    onChange={(e) => updateRow(row.id, 'monthlyUnits', e.target.value)}
                    className="font-mono-nums w-14 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </td>
                <td className="px-2 py-2">
                  <select
                    aria-label="Offsite ads tier"
                    value={row.offsiteAds}
                    onChange={(e) => updateRow(row.id, 'offsiteAds', e.target.value as OffsiteAdsTier)}
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    <option value="off">Off</option>
                    <option value="standard_15">15%</option>
                    <option value="discounted_12">12%</option>
                  </select>
                </td>
                <td
                  className={`font-mono-nums px-3 py-2 text-right font-semibold ${
                    row.monthlyProfit < 0
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {formatCurrency(row.monthlyProfit, currency)}
                </td>
                <td className="font-mono-nums px-2 py-2 text-right text-slate-700 dark:text-slate-300">
                  {row.marginPct.toFixed(1)}%
                </td>
                <td className="px-2 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => removeRow(row.id)}
                    disabled={rows.length <= 1}
                    aria-label={`Remove ${row.name}`}
                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-red-600 disabled:opacity-30 dark:hover:bg-slate-800"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Grouped Bar Chart */}
      <div className="mt-7 border-t border-slate-200 pt-6 dark:border-slate-800">
        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
          Monthly Revenue, Etsy Fees &amp; Net Profit by Product
        </h3>
        <div className="mt-3 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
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
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="Revenue" fill="#334155" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Fees" fill="#F1641E" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Profit" fill="#16A34A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </ToolPageShell>
  );
}
