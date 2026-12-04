import type { FAQSchemaItem } from '../hooks/usePageSEO';

export interface GuideSection {
  heading: string;
  paragraphs: string[];
}

export interface ToolGuideContent {
  title: string;
  sections: GuideSection[];
  faqs: FAQSchemaItem[];
}

export const TOOL_GUIDES: Record<string, ToolGuideContent> = {
  'fee-calculator': {
    title: 'How Etsy Seller Fees Work — And Where Margin Quietly Leaks',
    sections: [
      {
        heading: 'Every Fee Layer Applied to a Single Order',
        paragraphs: [
          'When a buyer checks out on Etsy, your gross order total is the item price multiplied by quantity plus any shipping fee you charge the buyer. Etsy applies its 6.5% transaction fee to that entire gross amount, including shipping—a policy introduced so sellers cannot artificially shift product prices into inflated shipping charges.',
          'On top of the transaction fee, you pay a $0.20 USD listing fee per unit sold (automatically renewed when multiple quantities sell in a single checkout) and an Etsy Payments processing fee. In the United States, Canada, and Australia, domestic payment processing is typically 3.0% plus $0.25 per order; in the United Kingdom and most Eurozone countries, processing sits around 4.0% plus £0.20 or €0.30, alongside country-specific Regulatory Operating Fees.',
          'Understanding how fixed and percentage charges interact matters most on lower-ticket goods. On a $12 order, the $0.20 listing fee plus $0.25 fixed payment charge already consume 3.75% of revenue before percentage deductions even start. Grouping low-priced items into sets or two-packs immediately lowers the fixed-fee drag per unit.',
        ],
      },
      {
        heading: 'The Offsite Ads Margin Trap',
        paragraphs: [
          'If a buyer clicks an Etsy Offsite Ad on Google, Meta, Pinterest, or Bing and purchases from your shop within 30 days, Etsy deducts an additional 15% fee (for shops under $10,000 in trailing 12-month sales) or a 12% mandatory fee (for shops at or above $10,000). Combined with transaction and payment fees, total platform deductions on an Offsite Ads order frequently reach 21% to 25% of gross revenue.',
          'Items priced under $25 with heavy shipping labels are especially vulnerable. If your baseline net margin on organic orders is only 15%, an Offsite Ads sale turns that order into an immediate cash loss—even though your shop dashboard looks busy. Note also that Offsite Ads attribution applies to any item the buyer ends up purchasing from your shop within the 30-day window, not just the specific listing they clicked.',
        ],
      },
      {
        heading: 'Practical Checkpoints Before You Publish',
        paragraphs: [
          'Always enter your true shipping label cost, rigid mailers, void fill, box tape, and thank-you cards—not just your raw craft materials. If you offer "free shipping," enter $0 in Shipping Charged and place the full postage expense into Your Actual Shipping Cost so your net profit reflects reality.',
          'Finally, toggle Offsite Ads on to stress-test whether your pricing survives paid acquisition without dipping below a healthy margin. If a listing drops negative at 12% or 15%, consider raising the base price slightly, introducing multi-unit bundles, or trimming packaging weight.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does Etsy charge the 6.5% transaction fee on shipping?',
        answer:
          'Yes. Etsy applies the 6.5% transaction fee—and Etsy Payments processing fees and any Offsite Ads fee—to the combined total of item price plus shipping charged to the buyer.',
      },
      {
        question: 'How does quantity affect the $0.20 listing fee?',
        answer:
          'When a buyer purchases multiple units of the same listing in one checkout, Etsy charges $0.20 USD (or regional currency equivalent) for the initial listing plus $0.20 for each additional unit auto-renewed.',
      },
      {
        question: 'Are sales tax or VAT collected from the buyer included in my fees?',
        answer:
          'Where Etsy collects and remits marketplace sales tax on your behalf, transaction fees are generally calculated on item plus shipping, though payment processing rules can vary by jurisdiction. Always verify your monthly Payment Account statement.',
      },
      {
        question: 'Can I turn off Etsy Offsite Ads?',
        answer:
          'Shops that earned less than $10,000 USD over the past 12 months can opt out of Offsite Ads in Shop Manager Settings. Once a shop crosses $10,000 USD in a 12-month period, participation becomes mandatory at the discounted 12% rate.',
      },
    ],
  },

  'price-calculator': {
    title: 'How to Price Handmade and Vintage Goods Backwards from Profit',
    sections: [
      {
        heading: 'Why Simple "Cost × 2" Pricing Breaks on Marketplaces',
        paragraphs: [
          'Traditional craft fair advice often suggests doubling material costs for wholesale and multiplying by four for retail. While convenient at a weekend market, naive markup multipliers ignore compound percentage fees. On Etsy, percentage deductions stack together: 6.5% transaction fee plus 3% to 4% payment processing, plus an occasional 12% or 15% Offsite Ads deduction and regional Regulatory Operating Fees.',
          'Because those percentages are taken from the final selling price—not from your cost—adding a flat 10% on top of your expenses does not cover a 10% fee. Reverse algebraic pricing solves for the exact price point where your target dollar profit or percentage margin holds true after every variable and fixed fee is subtracted.',
        ],
      },
      {
        heading: 'Counting True Cost of Goods Sold (COGS)',
        paragraphs: [
          'Before typing a number into the Material & Labor Cost field, total your raw materials, studio consumables (glaze, ink, thread, sandpaper, kiln firing), protective packaging, and a realistic hourly wage for your own production time. Paying yourself $0 per hour creates a hobby priced like a business—meaning you can never afford studio help, bulk material discounts, or replacement tools when orders scale.',
          'If you absorb postage into a "Free Shipping" listing, click Free Shipping ($0) for Shipping Charged and put your average zone postage cost into Your Postage Cost. Notice how raising Postage Cost pushes the recommended retail price upward by slightly more than the postage amount itself, because Etsy charges percentage fees on the higher item price required to cover postage.',
        ],
      },
      {
        heading: 'Choosing Between Dollar Profit and Margin Percentage',
        paragraphs: [
          'Target dollar profit works well for made-to-order goods where you want at least $15 or $25 left per hour of bench work regardless of material cost. Target margin percentage is better for comparing catalog SKUs, running 15% to 20% seasonal sales without losing money, and ensuring your bestsellers have enough buffer to absorb occasional Offsite Ads orders.',
          'Use the Price Sensitivity table below the calculator to check how a 10% seasonal coupon or a 10% boutique price increase shifts your real take-home cash. Often a modest $2 to $4 adjustment separates fragile breakeven listings from resilient, scalable products.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is a healthy profit margin on Etsy after all fees?',
        answer:
          'Most sustainable shops aim for a 25% to 40% net profit margin after materials, packaging, postage, and Etsy fees—before paying yourself or running seasonal discounts. Below 15%, a single sale discount or Offsite Ad click can wipe out profit.',
      },
      {
        question: 'Why does the calculator block a 90% target margin when Offsite Ads are on?',
        answer:
          'Because Etsy percentage fees consume roughly 9.5% organically—or 21.5% to 24.5% with Offsite Ads—the remaining share of each dollar is mathematically capped below 100% minus those percentage fees.',
      },
      {
        question: 'Should I build Offsite Ads into every listing price?',
        answer:
          'If you are over $10,000 in annual sales or keep Offsite Ads enabled, a common strategy is pricing for your desired margin on organic sales while checking that the 12% or 15% Offsite Ads scenario still remains cash-positive.',
      },
    ],
  },

  'profit-calculator': {
    title: 'Managing Multi-SKU Margins Across Your Whole Etsy Catalog',
    sections: [
      {
        heading: 'Why Store-Wide Profit Beats Single-Listing Guesswork',
        paragraphs: [
          'Many Etsy shops generate 70% of their net profit from 20% of their catalog while silently losing money on low-priced "loss leader" items, bulky corrugated boxes, or custom variations with hidden labor time. Evaluating one SKU in isolation rarely reveals where your monthly studio cash flow actually originates.',
          'By lining up your top products side by side with realistic monthly unit volume, you can spot high-revenue, low-margin traps immediately. Sometimes a $48 best-seller with heavy parcel postage nets less monthly cash than a $24 lightweight print or digital template selling half as many units. Looking at portfolio-level blended margin keeps your energy focused on your highest-yield work.',
        ],
      },
      {
        heading: 'Using CSV Exports for Bookkeeping and Seasonal Planning',
        paragraphs: [
          'Exporting your multi-item sheet to CSV lets you archive quarterly pricing snapshots in Google Sheets or Excel alongside your actual Etsy Payment Account CSV statements. Each exported file includes per-SKU unit economics, monthly totals, and a summary row so you can compare projected profit against real bank payouts.',
          'Before launching a shop-wide 20% off holiday or cyber-week promotion, duplicate your sheet and test which SKUs remain comfortably profitable at discounted prices—and which items should stay excluded from site-wide promos or offered only as minimum-spend bundle deals.',
        ],
      },
      {
        heading: 'Balancing Hero Products with Add-On Upsells',
        paragraphs: [
          'Notice how fixed per-order fees ($0.25 payment processing plus shipping label baselines) punish $8 to $12 standalone orders. Grouping small items into multi-packs, curated gift sets, or higher-order-value bundles spreads fixed costs across a larger cart total and noticeably lifts your shop-wide margin percentage.',
          'Track which SKUs trigger Offsite Ads frequently and test toggling 12% or 15% on those specific rows to see your true blended monthly take-home pay across both organic and ad-assisted orders.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is included in the exported CSV file?',
        answer:
          'The CSV download includes each product name, unit price, shipping charged, shipping cost, item cost, monthly units, Offsite Ads setting, monthly gross revenue, total Etsy fees, net monthly profit, margin percentage, and a summary totals row.',
      },
      {
        question: 'Is my catalog data saved on your servers?',
        answer:
          'No. All multi-item profit calculations and CSV file generation happen directly inside your browser so your product costs and pricing strategy stay private.',
      },
      {
        question: 'How should I handle Etsy Ads (CPC) spend alongside this sheet?',
        answer:
          'Etsy Ads daily budgets are billed separately from per-order transaction fees. Subtract your monthly Etsy Ads invoice from the Total Net Profit shown here to find your true store operating profit.',
      },
    ],
  },

  'ai-title-generator': {
    title: 'Writing Etsy Titles That Rank in Search and Convert Human Buyers',
    sections: [
      {
        heading: 'Front-Load What the Buyer Actually Types',
        paragraphs: [
          'Etsy search weighs words near the beginning of your listing title heavily, and mobile shoppers typically see only the first 35 to 45 characters while scrolling search grids. Leading with cute internal collection names ("The Clara Collection") or vague adjectives ("Gorgeous Unique Gift") wastes prime visibility.',
          'Start immediately with the exact noun and defining attributes a buyer would type into the search bar—for example, "Handmade Ceramic Matcha Bowl with Spout" instead of "Artisan Morning Tea Vessel." Clarity in the first five words improves both search relevance and click-through rate from shoppers scanning thumbnails quickly.',
        ],
      },
      {
        heading: 'Natural Readability Over Comma-Stuffed Keyword Lists',
        paragraphs: [
          'Older Etsy SEO habits packed titles with repetitive synonyms separated by vertical bars, slashes, or endless commas. Today, Etsy’s search engine handles phrase matching and synonym expansion much more naturally, while human shoppers expect titles that read like real products rather than spam.',
          'Readable, structured phrases ("Linen Apron for Pottery & Baking, Cross-Back Japanese Style") maintain strong buyer trust while still capturing secondary search queries like "pottery apron," "linen baking apron," and "Japanese cross back apron." Each of the five titles generated here tests a slightly different search angle—material-led, gift-led, style-led, or use-case-led—so you can pick the cleanest fit.',
        ],
      },
      {
        heading: 'Pairing Titles with Structured Attributes and Categories',
        paragraphs: [
          'Never waste scarce 140-character title space repeating attributes you already filled out in Etsy’s Category, Color, Material, and Occasion dropdowns unless shoppers actively type those words in search. Let structured attributes handle color and room tags while your title captures high-intent descriptive phrases.',
          'Always review AI-suggested titles carefully before saving: confirm exact materials (for example, solid walnut vs. walnut stain, sterling silver vs. silver-plated), verify measurements, and ensure zero third-party brand names appear.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is the maximum Etsy listing title length?',
        answer:
          'Etsy allows up to 140 characters per listing title. However, putting the primary product noun and key modifier in the first 45 to 60 characters ensures mobile buyers see what you sell immediately.',
      },
      {
        question: 'Should I repeat exact words across my title?',
        answer:
          'Usually no. Once a core keyword appears in your title, using remaining space for complementary buyer terms (occasion, style, recipient, or size) helps you match a broader range of search queries.',
      },
      {
        question: 'Do I still need to review AI-generated titles?',
        answer:
          'Yes. Always double-check that every material, dimension, and handmade claim accurately reflects your actual item and complies with Etsy’s Seller Policy and Intellectual Property rules.',
      },
    ],
  },

  'ai-tags-generator': {
    title: 'Mastering Etsy’s 13-Tag System Without Wasting Characters',
    sections: [
      {
        heading: 'Why Multi-Word 20-Character Long-Tail Phrases Win',
        paragraphs: [
          'Etsy gives every listing 13 tag slots, each strictly capped at 20 characters including spaces. Single-word tags like "mug," "candle," or "gift" waste valuable matching power and pit your shop against millions of mass listings where broad terms are nearly impossible to win.',
          'Instead, pack each slot with a two- or three-word descriptive phrase ("ceramic coffee mug," "gift for potter," "speckled stoneware") so Etsy’s search engine can match both exact buyer searches and cross-tag word combinations across your title and tags.',
        ],
      },
      {
        heading: 'Broaden Search Angles Instead of Repeating One Noun',
        paragraphs: [
          'You rarely need ten variations that all start with the exact same two words. Etsy mixes and matches individual keywords across all 13 tags and your listing title automatically. Using all 13 slots strategically across distinct buyer intents widens the number of real searches that can surface your listing.',
          'Aim to spread your 13 tags across five balanced buckets: core product and material phrases, aesthetic or interior style descriptors, intended recipient ("gift for mom," "chef gift"), occasion or seasonal hooks ("housewarming gift," "bridal shower"), and functional details ("personalized board," "juice groove tray"). Avoid duplicating attributes you already selected in your category or color dropdowns unless they form an indispensable buyer phrase.',
        ],
      },
      {
        heading: 'Why We Enforce the 20-Character Cap in Code',
        paragraphs: [
          'AI text models frequently miscount character lengths when generating lists, leaving sellers to manually trim tags inside Shop Manager. To save editing time, our backend strips unsupported punctuation, lowercases phrases cleanly, removes duplicates, and enforces in TypeScript that every response contains exactly 13 unique tags of 20 characters or fewer.',
          'Click Copy All 13 Tags to copy a clean comma-separated string you can paste directly into Etsy’s tag input box—Etsy automatically splits comma-separated text into individual tag chips.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Should Etsy tags include plurals or misspellings?',
        answer:
          'No. Etsy’s search engine automatically handles singular/plural root matching and common spelling corrections, so adding both "earring" and "earrings" wastes a precious tag slot.',
      },
      {
        question: 'Can I include punctuation or hashtags in Etsy tags?',
        answer:
          'Avoid punctuation, symbols, and hashtags in Etsy tags—Etsy restricts special characters and treats hashtags as noise. Clean lowercase phrases with spaces work best.',
      },
      {
        question: 'How does the Copy All button format the 13 tags?',
        answer:
          'Clicking Copy All copies all 13 tags as a comma-separated string, which you can paste directly into Etsy’s tag input field—Etsy automatically splits comma-separated text into individual tag chips.',
      },
    ],
  },

  'ai-description-generator': {
    title: 'Structuring Etsy Descriptions for Mobile Skimmers and Buyer Trust',
    sections: [
      {
        heading: 'Write for the First 160 Characters First',
        paragraphs: [
          'Google Search and Etsy both inspect the opening lines of your listing description for relevance, and mobile shoppers tap "Item details" looking for quick reassurance before adding to cart. Opening a listing with generic filler like "Welcome to my little shop! Thank you for stopping by!" buries crucial product context.',
          'Start with a warm, concrete two-sentence hook that explains who the item is for, what makes your studio’s materials or craftsmanship stand out, and how it feels in everyday use. When shoppers immediately recognize the value and quality of the piece, bounce rates drop and conversion climbs.',
        ],
      },
      {
        heading: 'Answer Buyer Questions Before They Have to Message You',
        paragraphs: [
          'Unclear sizing, ambiguous materials, and missing care instructions are leading drivers of pre-purchase hesitation and post-delivery return disputes. Separating specifications into clean, scannable sections—highlights, exact dimensions in both inches and centimeters for international buyers, finish notes, and what is included in the box—reduces repetitive inbox questions.',
          'For handmade or natural-material items (like solid walnut, stoneware clay, or hand-dyed linen), briefly noting subtle natural variations in grain, glaze, or weave sets healthy expectations and prevents disappointed reviews from buyers expecting factory uniformity.',
        ],
      },
      {
        heading: 'Set Honest Processing, Packaging, and Care Expectations',
        paragraphs: [
          'State your dispatch readiness clearly alongside simple care guidelines (such as hand-wash only, food-safe oil conditioning, or trimming a candle wick before each burn). Never promise guaranteed carrier delivery dates inside your listing description; instead explain how carefully items are wrapped and how buyers can reach out for rush or gift-note requests.',
          'Remember that Etsy listing descriptions support plain text only—use clean uppercase section headers and short line breaks so your copy reads cleanly across desktop and mobile apps. Reviewing your draft out loud once before publishing also catches repetitive phrasing and confirms every shipping turnaround promise matches your Etsy Shop Manager processing profile.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Do Etsy listing descriptions affect Etsy search ranking?',
        answer:
          'Yes. Etsy considers keywords in the opening lines of your listing description for search relevance, and clear descriptions also directly improve Google organic search indexing and buyer conversion rates.',
      },
      {
        question: 'Should I include both inches and centimeters in sizing?',
        answer:
          'Yes, especially if you ship internationally to the UK, Canada, Europe, or Australia. Dual units prevent costly size misunderstandings and reduce return requests.',
      },
      {
        question: 'Can I paste HTML formatting into Etsy descriptions?',
        answer:
          'No. Etsy listing descriptions are plain text only. Use clear line breaks, short section headers, and simple hyphens or bullet characters so your copy stays tidy on both desktop and mobile.',
      },
    ],
  },

  'ai-shop-name-generator': {
    title: 'Choosing an Etsy Shop Name That Scales Beyond Your First Product',
    sections: [
      {
        heading: 'Technical Rules and All-Lowercase URL Checks',
        paragraphs: [
          'Etsy shop names must be between 4 and 20 characters containing only letters and numbers—no spaces, hyphens, underscores, or symbols are permitted. Because Etsy displays shop URLs in lowercase (such as etsy.com/shop/yourname), always read your favorite candidates squished together in lowercase to make sure accidental word boundaries do not create awkward spellings.',
          'Using PascalCase inside Etsy Shop Manager (capitalizing the first letter of each word, like "CedarAndLoom" or "HearthStoneware") keeps your storefront banner, packing slips, and receipts effortless for buyers to read while staying 100% valid under Etsy’s formatting rules.',
        ],
      },
      {
        heading: 'Leave Room for Your Product Line to Grow',
        paragraphs: [
          'Naming your brand "OnlySoyCandles2026" or "BohoMacrameKeychains" locks you into one product and makes expansion awkward later. If there is any chance you might introduce ceramic trays, linen napkins, gift boxes, or digital patterns next year, pick a flexible studio name anchored in your aesthetic, craft medium, or workshop mood.',
          'Pair each shortlisted name with a crisp 5-to-8-word tagline for your Etsy shop announcement and social bio so visitors understand what you make within two seconds of landing on your storefront.',
        ],
      },
      {
        heading: 'Verify Availability and Trademarks Before Ordering Packaging',
        paragraphs: [
          'Once an Etsy shop name has been registered—even by an inactive or closed shop—Etsy permanently retires that handle and will not release it. Before printing custom stamps, care cards, or woven labels, test availability directly inside Etsy’s shop setup flow, check matching `.com` domain and social handles, and search national trademark databases (USPTO, UKIPO, EUIPO) to avoid expensive rebrands down the road.',
          'Finally, pronounce each contender over the phone or read it in a craft fair setting. Short, two-word names grounded in clear tactile imagery are far easier for repeat gift buyers to remember and recommend to friends than invented spellings with silent letters.',
        ],
      },
    ],
    faqs: [
      {
        question: 'How long can an Etsy shop name be?',
        answer:
          'Etsy limits shop names to 4–20 characters containing letters and numbers only—no spaces, hyphens, or symbols are allowed.',
      },
      {
        question: 'Can I change my Etsy shop name later?',
        answer:
          'Yes, Etsy allows you to change your shop name up to five times directly in Shop Manager (with more changes requiring Etsy Support review), though your previous shop name remains locked so others cannot claim it.',
      },
      {
        question: 'Does this tool check if a name is legally trademarked?',
        answer:
          'No. Our generator creates original creative ideas only—always run a search on Etsy, domain registrars, and national trademark registries before finalizing your brand.',
      },
    ],
  },

  'ai-customer-reply-generator': {
    title: 'Handling Difficult Etsy Buyer Messages Calmly and Professionally',
    sections: [
      {
        heading: 'De-Escalate First, Solve with Clear Next Steps Second',
        paragraphs: [
          'Receiving an upset message about a stalled tracking scan or damaged gift right before a busy weekend can feel stressful when you poured hours into making the order. Pausing to separate the buyer’s frustration from your craftsmanship protects both your peace of mind and your Star Seller response metrics.',
          'Acknowledge the buyer’s concern warmly in the very first sentence ("I am so sorry to hear the package arrived damaged—let’s get this sorted out for you right away"), state one clear action or option, and avoid defensive phrasing. Calm, structured replies resolve most misunderstandings before a buyer ever thinks about leaving a negative review.',
        ],
      },
      {
        heading: 'Keep Documentation Inside Etsy Messages for Purchase Protection',
        paragraphs: [
          'Never move order support, custom proof approvals, or damage resolution into personal email or text messages. Keeping every message and photo inside Etsy Messages ensures Etsy Support has a complete record if a case is opened.',
          'For qualifying orders shipped on time with valid tracking within Etsy’s Purchase Protection thresholds, Etsy can frequently refund buyers directly for parcels lost or damaged by carriers without deducting funds from your shop account. Guiding the buyer politely through sending two quick photos or opening a Purchase Protection claim turns a stressful carrier mistake into a five-star customer experience.',
        ],
      },
      {
        heading: 'Holding Boundaries Kindly on Custom or Out-of-Policy Requests',
        paragraphs: [
          'When a buyer asks to cancel a personalized order already in production or requests an impossible rush turnaround, lead with empathy ("Thank you for checking in!"), explain where the item currently stands in your studio workflow, and offer the best realistic alternative—such as a partial credit, next-day shipping upgrade, or future discount.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Should I ever move buyer support to personal email or text?',
        answer:
          'No. Keep all order discussions, custom approvals, and damage photos inside Etsy Messages so Etsy Support can verify the conversation if a case is ever opened.',
      },
      {
        question: 'How fast should I reply to Etsy customer messages?',
        answer:
          'To maintain Star Seller eligibility, Etsy requires replying to initial buyer messages within 24 hours (on at least 95% of messages). Using saved snippets or drafting calm templates speeds up response time.',
      },
      {
        question: 'Are pasted customer messages stored on CraftMargin?',
        answer:
          'No. Messages are forwarded strictly to generate your draft reply and are not stored in a database. Still, avoid pasting sensitive buyer street addresses, phone numbers, or full legal names into any AI tool.',
      },
    ],
  },

  'pinterest-generator': {
    title: 'Turning Etsy Listings into Evergreen Pinterest Search Traffic',
    sections: [
      {
        heading: 'Pinterest Works Like a Visual Search Engine, Not Social Media',
        paragraphs: [
          'Unlike short-lived social feeds where posts vanish from view within 48 hours, a well-titled Pinterest Pin can send qualified gift shoppers to your Etsy listing for months or years. Pinners actively search with high buying intent ("minimalist oak entryway bench," "personalized ceramic ring dish," "linen bridesmaid gift") weeks or months before weddings, holidays, and home makeovers.',
          'Publishing fresh Pins 60 to 90 days ahead of seasonal peaks gives Pinterest’s indexing algorithm time to understand your keywords and surface your product photography right when shoppers begin saving ideas to shopping boards.',
        ],
      },
      {
        heading: 'Write Benefit-Led Pin Titles and Natural Keyword Descriptions',
        paragraphs: [
          'Copy-pasting a long, comma-heavy Etsy listing title straight onto Pinterest rarely earns clicks. Pinterest titles perform far better when they stay concise (under 100 characters, with the key visual hook in the first 45 characters) and highlight the aesthetic or problem solved.',
          'Follow with a conversational 2-to-3 sentence Pin description weaving natural search phrases, materials, and a gentle invitation to view size or color options in your Etsy shop. Avoid dumping 15 or 20 hashtags at the bottom—Pinterest prioritizes natural readable sentences and 3 to 5 tightly relevant hashtags at most.',
        ],
      },
      {
        heading: 'Pairing Pin Copy with Vertical Photos and Direct Listing Links',
        paragraphs: [
          'Pair your Pin copy with crisp vertical 2:3 lifestyle photography showing scale and real-world context (a mug held in hands or a sconce lit on a wall), and link directly to the specific Etsy listing URL rather than your generic shop homepage. Check Etsy’s Share & Save program in Shop Manager as well—bringing your own external traffic through Share & Save links can earn fee credits on qualifying orders.',
          'Rotate 3 to 5 fresh Pin titles and descriptions per seasonal bestseller using different photo angles (studio flat-lay, packaging unboxing, styled shelf view) rather than pinning the identical caption repeatedly—this lets you test which visual hook earns the strongest outbound click rate without cluttering your Etsy shop itself.',
        ],
      },
    ],
    faqs: [
      {
        question: 'How long should a Pinterest Pin title be?',
        answer:
          'Pinterest allows up to 100 characters for Pin titles, though only the first 40 to 50 characters typically appear in crowded mobile feeds—front-load your strongest visual keyword.',
      },
      {
        question: 'Should I stuff 20 hashtags into Pinterest descriptions?',
        answer:
          'No. Pinterest prioritizes natural keyword sentences in descriptions and titles. Stick to clean conversational phrasing with at most 3 to 5 tightly relevant hashtags—or none at all.',
      },
      {
        question: 'Can pinning my own Etsy listings trigger Offsite Ads fees?',
        answer:
          'No. Organic Pins you publish yourself do not trigger Etsy Offsite Ads fees—Offsite Ads only apply when a buyer clicks a paid advertisement placed by Etsy.',
      },
    ],
  },
};
