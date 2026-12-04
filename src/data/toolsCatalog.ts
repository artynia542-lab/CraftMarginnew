export type ToolCategory = 'calculator' | 'ai';

export interface ToolMeta {
  id: string;
  slug: string;
  path: string;
  name: string;
  shortName: string;
  category: ToolCategory;
  categoryLabel: string;
  tagline: string;
  seoTitle: string;
  seoDescription: string;
  relatedIds: string[];
}

export const TOOLS_CATALOG: ToolMeta[] = [
  {
    id: 'fee-calculator',
    slug: 'etsy-fee-calculator',
    path: '/tools/etsy-fee-calculator',
    name: 'Etsy Fee Calculator',
    shortName: 'Fee Calculator',
    category: 'calculator',
    categoryLabel: 'Pricing & Margin',
    tagline: 'Break down listing, transaction, payment processing, and Offsite Ads fees per order.',
    seoTitle: 'Etsy Fee Calculator — Profit & Margin Breakdown | CraftMargin',
    seoDescription:
      'Calculate exact Etsy listing, 6.5% transaction, payment processing, and Offsite Ads fees across USD, GBP, CAD, EUR, and AUD with instant profit margin charts.',
    relatedIds: ['price-calculator', 'profit-calculator', 'ai-title-generator'],
  },
  {
    id: 'price-calculator',
    slug: 'etsy-price-calculator',
    path: '/tools/etsy-price-calculator',
    name: 'Etsy Price Calculator',
    shortName: 'Price Calculator',
    category: 'calculator',
    categoryLabel: 'Reverse Pricing',
    tagline: 'Start from your costs and target profit or margin % to find the exact listing price.',
    seoTitle: 'Etsy Price Calculator — Reverse Margin Pricing | CraftMargin',
    seoDescription:
      'Work backwards from material, shipping, and packaging costs to calculate the exact Etsy selling price needed to hit your target dollar profit or margin %.',
    relatedIds: ['fee-calculator', 'profit-calculator', 'ai-description-generator'],
  },
  {
    id: 'profit-calculator',
    slug: 'etsy-profit-calculator',
    path: '/tools/etsy-profit-calculator',
    name: 'Etsy Multi-Item Profit Calculator',
    shortName: 'Profit Calculator',
    category: 'calculator',
    categoryLabel: 'Catalog & CSV',
    tagline: 'Compare monthly profits across multiple SKUs in one workspace and export to CSV.',
    seoTitle: 'Etsy Profit Calculator — Multi-SKU CSV Planner | CraftMargin',
    seoDescription:
      'Estimate monthly revenue, total Etsy fees, and net profit across your full product catalog at once, then export your margin sheet to CSV.',
    relatedIds: ['fee-calculator', 'price-calculator', 'pinterest-generator'],
  },
  {
    id: 'ai-title-generator',
    slug: 'ai-title-generator',
    path: '/tools/ai-title-generator',
    name: 'AI Etsy Title Generator',
    shortName: 'AI Title Generator',
    category: 'ai',
    categoryLabel: 'AI Listing SEO',
    tagline: 'Generate 5 buyer-focused Etsy titles under 140 characters with live length counts.',
    seoTitle: 'Free AI Etsy Title Generator (Under 140 Chars) | CraftMargin',
    seoDescription:
      'Create 5 natural, search-optimized Etsy listing titles based on material, style, audience, and occasion with live 140-character counters.',
    relatedIds: ['ai-tags-generator', 'ai-description-generator', 'pinterest-generator'],
  },
  {
    id: 'ai-tags-generator',
    slug: 'ai-tags-generator',
    path: '/tools/ai-tags-generator',
    name: 'AI Etsy Tags Generator',
    shortName: 'AI Tags Generator',
    category: 'ai',
    categoryLabel: 'AI Listing SEO',
    tagline: 'Generate all 13 Etsy tags strictly capped at 20 characters each with one-click copy.',
    seoTitle: 'Free AI Etsy Tags Generator — 13 Tags (<=20 Ch) | CraftMargin',
    seoDescription:
      'Generate exactly 13 long-tail Etsy search tags, strictly enforced to 20 characters or fewer in code, with a one-click Copy All button.',
    relatedIds: ['ai-title-generator', 'ai-description-generator', 'pinterest-generator'],
  },
  {
    id: 'ai-description-generator',
    slug: 'ai-description-generator',
    path: '/tools/ai-description-generator',
    name: 'AI Etsy Description Generator',
    shortName: 'AI Description',
    category: 'ai',
    categoryLabel: 'AI Copywriting',
    tagline: 'Draft structured descriptions with hook, highlights, sizing, and shipping & care.',
    seoTitle: 'Free AI Etsy Description Generator — Structured | CraftMargin',
    seoDescription:
      'Turn product specs into a clear four-part Etsy listing description covering the opening hook, product details, sizing, and shipping & care.',
    relatedIds: ['ai-title-generator', 'ai-tags-generator', 'ai-customer-reply-generator'],
  },
  {
    id: 'ai-shop-name-generator',
    slug: 'ai-shop-name-generator',
    path: '/tools/ai-shop-name-generator',
    name: 'AI Etsy Shop Name Generator',
    shortName: 'AI Shop Names',
    category: 'ai',
    categoryLabel: 'AI Branding',
    tagline: 'Brainstorm 15 memorable shop name ideas under 20 characters paired with taglines.',
    seoTitle: 'Free AI Etsy Shop Name Generator — 15 Ideas | CraftMargin',
    seoDescription:
      'Discover 15 original Etsy shop name ideas formatted to fit Etsy’s 20-character limit, each paired with a concise brand tagline.',
    relatedIds: ['ai-title-generator', 'ai-description-generator', 'fee-calculator'],
  },
  {
    id: 'ai-customer-reply-generator',
    slug: 'ai-customer-reply-generator',
    path: '/tools/ai-customer-reply-generator',
    name: 'AI Customer Reply Generator',
    shortName: 'Customer Replies',
    category: 'ai',
    categoryLabel: 'AI Shop Support',
    tagline: 'Paste a buyer inquiry and draft a calm, polite, policy-aware reply in seconds.',
    seoTitle: 'Free AI Etsy Customer Reply Generator | CraftMargin',
    seoDescription:
      'Draft calm, empathetic, professional replies to Etsy customer inquiries, shipping questions, custom requests, and return messages.',
    relatedIds: ['ai-description-generator', 'fee-calculator', 'price-calculator'],
  },
  {
    id: 'pinterest-generator',
    slug: 'pinterest-generator',
    path: '/tools/pinterest-generator',
    name: 'Pinterest Pin Generator for Etsy',
    shortName: 'Pinterest Pins',
    category: 'ai',
    categoryLabel: 'AI Traffic Growth',
    tagline: 'Create 5 click-worthy Pin titles and 3 keyword-rich descriptions for Etsy listings.',
    seoTitle: 'Free Pinterest Pin Generator for Etsy Shops | CraftMargin',
    seoDescription:
      'Repurpose your Etsy products into search-friendly Pinterest Pin titles and descriptions designed to drive steady external traffic.',
    relatedIds: ['ai-title-generator', 'ai-tags-generator', 'profit-calculator'],
  },
];

export function getToolById(id: string): ToolMeta | undefined {
  return TOOLS_CATALOG.find((t) => t.id === id);
}
