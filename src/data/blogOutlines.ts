export interface BlogOutline {
  slug: string;
  title: string;
  targetKeyword: string;
  audience: string;
  estimatedReadTime: string;
  summary: string;
  relatedToolPath: string;
  relatedToolName: string;
  outlineSections: Array<{
    heading: string;
    bullets: string[];
  }>;
  editorialNotes: string;
}

export const BLOG_OUTLINES: BlogOutline[] = [
  {
    slug: 'etsy-fee-breakdown-and-margin-math',
    title: 'Starter Outline 01: Complete Etsy Fee Breakdown & Real Margin Math',
    targetKeyword: 'etsy seller fees breakdown',
    audience: 'New and growing US, UK, Canadian, and EU Etsy sellers',
    estimatedReadTime: '7 min guide (Outline)',
    summary:
      'An editorial blueprint explaining how listing, transaction, regional payment processing, and regulatory fees stack on a single order—with worked examples.',
    relatedToolPath: '/tools/etsy-fee-calculator',
    relatedToolName: 'Etsy Fee Calculator',
    outlineSections: [
      {
        heading: 'H2: Why Gross Revenue ≠ Money Deposited in Your Bank',
        bullets: [
          'Define gross order total (item price + shipping charged) vs. seller net payout.',
          'Clarify why Etsy applies the 6.5% transaction fee to shipping as well as item price.',
        ],
      },
      {
        heading: 'H2: Line-by-Line Fee Schedule by Region (US, UK, CA, EU)',
        bullets: [
          'Listing fee ($0.20 USD or local equivalent per unit sold).',
          'Transaction fee (6.5% across item + shipping).',
          'Etsy Payments processing fee differences (e.g., 3% + $0.25 US vs. 4% + £0.20 UK / €0.30 EU).',
          'Regional Regulatory Operating Fees and when VAT applies to seller fees.',
        ],
      },
      {
        heading: 'H2: Worked Example — A $38 Mug with Free Shipping vs. Paid Shipping',
        bullets: [
          'Side-by-side table showing fees, postage, COGS, and final margin %.',
          'Direct callout linking to the interactive Etsy Fee Calculator.',
        ],
      },
    ],
    editorialNotes:
      'Starter outline only: expand each section with your own shop screenshots and current verified figures from etsy.com/legal/fees before publishing.',
  },
  {
    slug: 'how-to-price-handmade-goods-for-offsite-ads',
    title: 'Starter Outline 02: How to Price Handmade Products for Offsite Ads Survival',
    targetKeyword: 'etsy offsite ads pricing strategy',
    audience: 'Shops approaching or exceeding $10,000 in annual Etsy sales',
    estimatedReadTime: '6 min guide (Outline)',
    summary:
      'A practical pricing structure showing how to prevent 12% and 15% Offsite Ads fees from turning bestsellers into accidental losses.',
    relatedToolPath: '/tools/etsy-price-calculator',
    relatedToolName: 'Etsy Price Calculator',
    outlineSections: [
      {
        heading: 'H2: Understanding the 15% vs. 12% Offsite Ads Thresholds',
        bullets: [
          'Explain the 30-day attribution window and mandatory participation above $10,000/yr.',
          'Show why total Etsy deductions climb past 21%–24% on an attributed order.',
        ],
      },
      {
        heading: 'H2: Why Naive Markup Multipliers Fail Under Stacked Percentage Fees',
        bullets: [
          'Contrast "Cost × 2" craft-fair pricing against reverse algebraic margin math.',
          'Demonstrate how to include hourly bench labor and packaging in COGS.',
        ],
      },
      {
        heading: 'H2: Portfolio Buffer Strategy (Pricing for Blended Margin)',
        bullets: [
          'How to verify breakeven points on low-ticket items under $25.',
          'Using bundle listings and quantity packs to absorb fixed fees.',
        ],
      },
    ],
    editorialNotes:
      'Starter outline only: add two or three real SKU examples from your niche and link directly to the Reverse Price Calculator.',
  },
  {
    slug: 'etsy-13-tags-long-tail-seo-framework',
    title: 'Starter Outline 03: The 13-Tag Framework for Long-Tail Etsy Search',
    targetKeyword: 'etsy 13 tags seo strategy',
    audience: 'Makers refreshing underperforming listings',
    estimatedReadTime: '6 min guide (Outline)',
    summary:
      'How to allocate all 13 Etsy tag slots (20 characters max each) across intent buckets without wasting space on duplicate single words.',
    relatedToolPath: '/tools/ai-tags-generator',
    relatedToolName: 'AI Tags Generator',
    outlineSections: [
      {
        heading: 'H2: How Etsy Query Matching Combines Title, Tags, and Attributes',
        bullets: [
          'Explain broad matching vs. exact phrase matching inside Etsy search.',
          'Why repeating your Category or Color attribute verbatim inside tags wastes slots.',
        ],
      },
      {
        heading: 'H2: The 5-Bucket Distribution Across 13 Tags',
        bullets: [
          'Slots 1–3: Core product + primary material phrases.',
          'Slots 4–6: Style, room, or aesthetic descriptors.',
          'Slots 7–9: Recipient and gifting intent phrases.',
          'Slots 10–11: Occasion and seasonal hooks.',
          'Slots 12–13: Functional problem solved or niche variations.',
        ],
      },
      {
        heading: 'H2: Formatting Rules (20-Character Limit, No Punctuation)',
        bullets: [
          'Why singular vs. plural duplication is unnecessary.',
          'Workflow pairing AI Title Generator + AI Tags Generator.',
        ],
      },
    ],
    editorialNotes:
      'Starter outline only: insert before/after listing examples from your own shop audit and avoid claiming guaranteed search rank outcomes.',
  },
  {
    slug: 'turning-etsy-listings-into-pinterest-traffic',
    title: 'Starter Outline 04: Turning Etsy Listings into Evergreen Pinterest Traffic',
    targetKeyword: 'pinterest marketing for etsy sellers',
    audience: 'Sellers looking to diversify traffic beyond Etsy internal search',
    estimatedReadTime: '5 min guide (Outline)',
    summary:
      'A repeatable weekly workflow for converting product photos and listing keywords into high-intent Pinterest Pins that link back to your shop.',
    relatedToolPath: '/tools/pinterest-generator',
    relatedToolName: 'Pinterest Pin Generator',
    outlineSections: [
      {
        heading: 'H2: Why Pinterest Behaves Like Visual Search, Not Short-Form Social',
        bullets: [
          'Compare Pin lifespan against short-lived social posts.',
          'Identify seasonal lead times (pinning 60–90 days ahead of holidays and weddings).',
        ],
      },
      {
        heading: 'H2: Anatomy of a High-Click Etsy Pin',
        bullets: [
          'Vertical 2:3 lifestyle photography showing scale and context.',
          'Concise 40–100 character benefit-first Pin title.',
          'Natural keyword Pin description with direct product URL.',
        ],
      },
      {
        heading: 'H2: Tracking External Clicks & Share & Save Eligibility',
        bullets: [
          'Using Etsy Shop Stats and Share & Save links cleanly.',
        ],
      },
    ],
    editorialNotes:
      'Starter outline only: expand with your own Canva/photography templates and verified Etsy Share & Save terms.',
  },
  {
    slug: 'handling-difficult-etsy-buyer-messages-professionally',
    title: 'Starter Outline 05: Handling Difficult Etsy Buyer Messages Calmly',
    targetKeyword: 'etsy customer service reply templates',
    audience: 'Shop owners protecting Star Seller response metrics and buyer trust',
    estimatedReadTime: '5 min guide (Outline)',
    summary:
      'Practical scripts and de-escalation habits for shipping delays, damaged parcels, custom change requests, and out-of-policy return inquiries.',
    relatedToolPath: '/tools/ai-customer-reply-generator',
    relatedToolName: 'AI Customer Reply Generator',
    outlineSections: [
      {
        heading: 'H2: The 24-Hour Response Rule and Keeping Everything in Etsy Messages',
        bullets: [
          'Why off-platform emails weaken seller protection during disputes.',
          'How Star Seller message response rate is measured.',
        ],
      },
      {
        heading: 'H2: Four Common Scenarios & De-Escalation Structure',
        bullets: [
          'Carrier delay / stalled tracking scan.',
          'Arrived damaged (requesting packaging + item photos politely for Purchase Protection).',
          'Missed personalization details or late cancellation request.',
          'Saying no kindly when an order exceeds custom capacity.',
        ],
      },
      {
        heading: 'H2: Building Reusable Saved Snippets Without Sounding Robotic',
        bullets: [
          'Personalizing the opening line before pasting your core policy steps.',
        ],
      },
    ],
    editorialNotes:
      'Starter outline only: tailor templates to match your actual return window, processing times, and local consumer law.',
  },
];
