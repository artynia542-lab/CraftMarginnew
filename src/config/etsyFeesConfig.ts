/**
 * Centralized Etsy Fee Rates Configuration
 * ---------------------------------------------------------------------------
 * IMPORTANT: Etsy updates fee structures periodically by region and program.
 * All calculator formulas read exclusively from this config file so you can
 * update rates in one place without touching UI code.
 *
 * Official reference: https://www.etsy.com/legal/fees
 */

export type CurrencyCode = 'USD' | 'GBP' | 'CAD' | 'EUR' | 'AUD';

export type OffsiteAdsTier = 'off' | 'standard_15' | 'discounted_12';

export interface RegionFeeProfile {
  code: CurrencyCode;
  label: string;
  symbol: string;
  /** Listing fee per item quantity sold (converted from $0.20 USD baseline) */
  listingFeePerUnit: number;
  /** Transaction fee rate applied to item price + shipping charged */
  transactionFeeRate: number;
  /** Etsy Payments processing percentage rate */
  paymentProcessingRate: number;
  /** Etsy Payments fixed fee per order */
  paymentProcessingFixed: number;
  /** Optional regional Regulatory Operating Fee rate (e.g., UK 0.32%, EU countries vary) */
  defaultRegulatoryRate: number;
  regulatoryNote: string;
}

export const ETSY_FEE_METADATA = {
  ratesLastUpdated: 'December 2026',
  officialFeesUrl: 'https://www.etsy.com/legal/fees',
  officialPaymentsPolicyUrl: 'https://www.etsy.com/legal/etsy-payments',
  notes:
    'Rates are editable defaults based on published Etsy standard US, UK, Canada, EU, and Australia schedules. Regional VAT on seller fees and specific country Regulatory Operating Fees may vary.',
} as const;

export const OFFSITE_ADS_RATES: Record<OffsiteAdsTier, { label: string; rate: number; description: string }> = {
  off: {
    label: 'Off (Direct / Organic Sale)',
    rate: 0,
    description: 'Buyer did not purchase through an Etsy Offsite Ad.',
  },
  standard_15: {
    label: 'On — 15% (Under $10,000/yr)',
    rate: 0.15,
    description: 'Standard rate for shops with under $10,000 USD annual sales.',
  },
  discounted_12: {
    label: 'On — 12% (Over $10,000/yr)',
    rate: 0.12,
    description: 'Discounted mandatory rate for shops above $10,000 USD annual sales.',
  },
};

export const REGION_FEE_PROFILES: Record<CurrencyCode, RegionFeeProfile> = {
  USD: {
    code: 'USD',
    label: 'United States (USD $)',
    symbol: '$',
    listingFeePerUnit: 0.2,
    transactionFeeRate: 0.065,
    paymentProcessingRate: 0.03,
    paymentProcessingFixed: 0.25,
    defaultRegulatoryRate: 0,
    regulatoryNote: 'No regulatory operating fee for US-based sellers.',
  },
  GBP: {
    code: 'GBP',
    label: 'United Kingdom (GBP £)',
    symbol: '£',
    listingFeePerUnit: 0.16, // Approx £ equivalent of $0.20 USD
    transactionFeeRate: 0.065,
    paymentProcessingRate: 0.04,
    paymentProcessingFixed: 0.2,
    defaultRegulatoryRate: 0.0032, // 0.32% UK Regulatory Operating Fee
    regulatoryNote: 'Includes 0.32% UK Regulatory Operating Fee (editable).',
  },
  CAD: {
    code: 'CAD',
    label: 'Canada (CAD $)',
    symbol: 'CA$',
    listingFeePerUnit: 0.27, // Approx CAD equivalent of $0.20 USD
    transactionFeeRate: 0.065,
    paymentProcessingRate: 0.03,
    paymentProcessingFixed: 0.25,
    defaultRegulatoryRate: 0,
    regulatoryNote: 'Domestic CAD processing rate (cross-border currency conversion may add 2.5%).',
  },
  EUR: {
    code: 'EUR',
    label: 'Europe / Eurozone (EUR €)',
    symbol: '€',
    listingFeePerUnit: 0.19, // Approx EUR equivalent of $0.20 USD
    transactionFeeRate: 0.065,
    paymentProcessingRate: 0.04,
    paymentProcessingFixed: 0.3,
    defaultRegulatoryRate: 0.004, // ~0.4% representative EU digital services / regulatory fee
    regulatoryNote: 'Includes representative 0.40% EU Regulatory Operating Fee (varies by country).',
  },
  AUD: {
    code: 'AUD',
    label: 'Australia (AUD $)',
    symbol: 'A$',
    listingFeePerUnit: 0.31, // Approx AUD equivalent of $0.20 USD
    transactionFeeRate: 0.065,
    paymentProcessingRate: 0.03,
    paymentProcessingFixed: 0.25,
    defaultRegulatoryRate: 0,
    regulatoryNote: 'Standard Australian domestic Etsy Payments schedule.',
  },
};

export interface FeeCalculationInput {
  itemPrice: number;
  shippingCharged: number;
  shippingCost: number;
  itemCost: number;
  quantity: number;
  offsiteAds: OffsiteAdsTier;
  currency: CurrencyCode;
  includeRegulatoryFee?: boolean;
}

export interface FeeCalculationResult {
  grossRevenue: number;
  itemRevenue: number;
  listingFee: number;
  transactionFee: number;
  paymentProcessingFee: number;
  offsiteAdsFee: number;
  regulatoryFee: number;
  totalEtsyFees: number;
  totalSellerCosts: number;
  netProfit: number;
  profitMarginPct: number;
  effectiveFeeRatePct: number;
  returnOnCostPct: number;
}

export function calculateEtsyFees(input: FeeCalculationInput): FeeCalculationResult {
  const profile = REGION_FEE_PROFILES[input.currency] || REGION_FEE_PROFILES.USD;
  const qty = Math.max(1, Math.floor(Number(input.quantity) || 1));
  const itemPrice = Math.max(0, Number(input.itemPrice) || 0);
  const shippingCharged = Math.max(0, Number(input.shippingCharged) || 0);
  const shippingCost = Math.max(0, Number(input.shippingCost) || 0);
  const itemCost = Math.max(0, Number(input.itemCost) || 0);

  const itemRevenue = itemPrice * qty;
  const grossRevenue = itemRevenue + shippingCharged;

  const listingFee = profile.listingFeePerUnit * qty;
  const transactionFee = grossRevenue * profile.transactionFeeRate;
  const paymentProcessingFee =
    grossRevenue > 0
      ? grossRevenue * profile.paymentProcessingRate + profile.paymentProcessingFixed
      : 0;

  const offsiteRate = OFFSITE_ADS_RATES[input.offsiteAds]?.rate ?? 0;
  const offsiteAdsFee = grossRevenue * offsiteRate;

  const regulatoryRate = input.includeRegulatoryFee ? profile.defaultRegulatoryRate : 0;
  const regulatoryFee = grossRevenue * regulatoryRate;

  const totalEtsyFees =
    listingFee + transactionFee + paymentProcessingFee + offsiteAdsFee + regulatoryFee;

  const totalSellerCosts = itemCost * qty + shippingCost;
  const netProfit = grossRevenue - totalEtsyFees - totalSellerCosts;
  const profitMarginPct = grossRevenue > 0 ? (netProfit / grossRevenue) * 100 : 0;
  const effectiveFeeRatePct = grossRevenue > 0 ? (totalEtsyFees / grossRevenue) * 100 : 0;
  const returnOnCostPct = totalSellerCosts > 0 ? (netProfit / totalSellerCosts) * 100 : 0;

  return {
    grossRevenue,
    itemRevenue,
    listingFee,
    transactionFee,
    paymentProcessingFee,
    offsiteAdsFee,
    regulatoryFee,
    totalEtsyFees,
    totalSellerCosts,
    netProfit,
    profitMarginPct,
    effectiveFeeRatePct,
    returnOnCostPct,
  };
}

export interface ReversePriceInput {
  itemCost: number;
  packagingCost: number;
  shippingCost: number;
  shippingCharged: number;
  quantity: number;
  targetMode: 'profit_amount' | 'margin_percent';
  targetValue: number;
  offsiteAds: OffsiteAdsTier;
  currency: CurrencyCode;
  includeRegulatoryFee?: boolean;
}

export interface ReversePriceResult {
  feasible: boolean;
  errorMessage?: string;
  recommendedUnitPrice: number;
  recommendedOrderSubtotal: number;
  breakdown: FeeCalculationResult;
  maxPossibleMarginPct: number;
}

export function calculateRecommendedPrice(input: ReversePriceInput): ReversePriceResult {
  const profile = REGION_FEE_PROFILES[input.currency] || REGION_FEE_PROFILES.USD;
  const qty = Math.max(1, Math.floor(Number(input.quantity) || 1));
  const itemCost = Math.max(0, Number(input.itemCost) || 0);
  const packagingCost = Math.max(0, Number(input.packagingCost) || 0);
  const shippingCost = Math.max(0, Number(input.shippingCost) || 0);
  const shippingCharged = Math.max(0, Number(input.shippingCharged) || 0);
  const targetValue = Math.max(0, Number(input.targetValue) || 0);

  const offsiteRate = OFFSITE_ADS_RATES[input.offsiteAds]?.rate ?? 0;
  const regulatoryRate = input.includeRegulatoryFee ? profile.defaultRegulatoryRate : 0;

  const totalPctFees =
    profile.transactionFeeRate +
    profile.paymentProcessingRate +
    offsiteRate +
    regulatoryRate;

  const fixedEtsyFees = profile.listingFeePerUnit * qty + profile.paymentProcessingFixed;
  const totalUnitAndOrderCosts = itemCost * qty + packagingCost + shippingCost;
  const maxPossibleMarginPct = (1 - totalPctFees) * 100;

  let grossRevenueNeeded = 0;

  if (input.targetMode === 'margin_percent') {
    const targetMarginRatio = targetValue / 100;
    const denominator = 1 - totalPctFees - targetMarginRatio;
    if (denominator <= 0.001) {
      return {
        feasible: false,
        errorMessage: `With current percentage fees (${(totalPctFees * 100).toFixed(1)}%), the maximum mathematically achievable margin is ${maxPossibleMarginPct.toFixed(1)}%. Lower your target margin below ${maxPossibleMarginPct.toFixed(1)}%.`,
        recommendedUnitPrice: 0,
        recommendedOrderSubtotal: 0,
        breakdown: calculateEtsyFees({
          itemPrice: 0,
          shippingCharged,
          shippingCost: shippingCost + packagingCost,
          itemCost,
          quantity: qty,
          offsiteAds: input.offsiteAds,
          currency: input.currency,
          includeRegulatoryFee: input.includeRegulatoryFee,
        }),
        maxPossibleMarginPct,
      };
    }
    grossRevenueNeeded = (fixedEtsyFees + totalUnitAndOrderCosts) / denominator;
  } else {
    const denominator = 1 - totalPctFees;
    grossRevenueNeeded = (targetValue + fixedEtsyFees + totalUnitAndOrderCosts) / denominator;
  }

  const orderSubtotal = Math.max(0, grossRevenueNeeded - shippingCharged);
  const recommendedUnitPrice = orderSubtotal / qty;

  const breakdown = calculateEtsyFees({
    itemPrice: recommendedUnitPrice,
    shippingCharged,
    shippingCost: shippingCost + packagingCost,
    itemCost,
    quantity: qty,
    offsiteAds: input.offsiteAds,
    currency: input.currency,
    includeRegulatoryFee: input.includeRegulatoryFee,
  });

  return {
    feasible: true,
    recommendedUnitPrice,
    recommendedOrderSubtotal: orderSubtotal,
    breakdown,
    maxPossibleMarginPct,
  };
}

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const symbol = REGION_FEE_PROFILES[currency]?.symbol ?? '$';
  const sign = amount < 0 ? '-' : '';
  return `${sign}${symbol}${Math.abs(amount).toFixed(2)}`;
}
