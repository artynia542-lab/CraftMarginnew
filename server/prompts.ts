/**
 * Editable AI Prompts for CraftMargin Tools (D through I)
 * ---------------------------------------------------------------------------
 * Keep all system instructions and prompt templates here so tone, SEO rules,
 * and Etsy policy reminders can be tuned independently of route handlers.
 */

export type AiToolId =
  | 'title'
  | 'tags'
  | 'description'
  | 'shopName'
  | 'customerReply'
  | 'pinterest';

export interface PromptPayload {
  system: string;
  user: string;
  maxTokens: number;
}

const SHARED_POLICY_SYSTEM = `You are a practical, experienced Etsy marketplace copywriter and pricing strategist helping independent makers and vintage/craft sellers.
Rules you must follow:
- Never include trademarked third-party brands unless the seller explicitly states they own the rights; avoid Etsy-prohibited keyword stuffing or deceptive claims.
- Write clear, natural, human English suited to US, UK, Canadian, and European buyers.
- Return ONLY valid JSON with no markdown code fences, no commentary before or after the JSON object.`;

export function buildPromptForTool(tool: AiToolId, inputs: Record<string, string>): PromptPayload {
  switch (tool) {
    case 'title':
      return {
        system: SHARED_POLICY_SYSTEM,
        maxTokens: 700,
        user: `Generate 5 distinct, high-converting, SEO-friendly Etsy listing titles based on the product details below.
Each title MUST be 140 characters or fewer, front-load the strongest buyer search phrase, read naturally (no spammy symbol walls), and explore slightly different buyer search angles.

Product Type: ${inputs.productType}
Material: ${inputs.material || 'Not specified'}
Style: ${inputs.style || 'Not specified'}
Target Audience: ${inputs.audience || 'General shoppers'}
Occasion: ${inputs.occasion || 'Everyday / Gift'}

Return strictly this JSON structure:
{
  "titles": [
    { "title": "...", "focusAngle": "Short 3-5 word label of the SEO angle" }
  ]
}`,
      };

    case 'tags':
      return {
        system: SHARED_POLICY_SYSTEM,
        maxTokens: 700,
        user: `Generate Etsy search tags for the product below.
CRITICAL ETSY RULES:
- Return AT LEAST 13 distinct, multi-word long-tail tags (we will enforce exact 13 tags in code).
- Every single tag MUST be 20 characters or fewer (including spaces). Count characters carefully!
- Do not repeat words unnecessarily across every tag; cover synonyms, buyer intent, gift intent, material, and style.
- Lowercase preferred, letters/numbers/spaces only (no punctuation).

Product Type: ${inputs.productType}
Core Keywords: ${inputs.keywords || 'Not specified'}
Style / Aesthetic: ${inputs.style || 'Not specified'}
Target Buyer: ${inputs.audience || 'General shoppers'}

Return strictly this JSON structure:
{
  "tags": ["tag one", "tag two", "..."]
}`,
      };

    case 'description':
      return {
        system: SHARED_POLICY_SYSTEM,
        maxTokens: 1200,
        user: `Write a structured, persuasive, policy-compliant Etsy listing description for the item below.

Product Details: ${inputs.productDetails}
Materials & Dimensions: ${inputs.materialsSizing || 'Not specified'}
Shipping & Care Notes: ${inputs.shippingCare || 'Standard handmade processing & gentle care'}
Desired Tone: ${inputs.tone || 'Warm & Artisan'}

Return strictly this JSON structure with four distinct sections:
{
  "hook": "2-3 compelling sentences connecting emotionally with the buyer and explaining why this piece stands out.",
  "details": "Bullet-friendly or short-paragraph product highlights, craftsmanship details, and ideal gift/use cases.",
  "sizing": "Clear breakdown of dimensions, materials, variations, or what is included in the order.",
  "shippingAndCare": "Helpful processing, packaging, and care instructions written reassuringly without making guaranteed carrier promises."
}`,
      };

    case 'shopName':
      return {
        system: SHARED_POLICY_SYSTEM,
        maxTokens: 1100,
        user: `Brainstorm 15 memorable, original Etsy shop name ideas with short brand taglines.
Etsy shop name rules:
- 4 to 20 characters each, letters and numbers only (no spaces or punctuation, PascalCase or single word works best).
- Avoid generic clichés and obvious trademarked names.
- Provide varied styles: poetic, studio-style, maker-focused, and descriptive.

Niche / Product Focus: ${inputs.niche}
Brand Vibe: ${inputs.vibe || 'Modern & Craft-led'}
Keywords to weave in (optional): ${inputs.keywords || 'None specified'}

Return strictly this JSON structure:
{
  "names": [
    { "name": "StudioName", "tagline": "Short 5-9 word brand tagline." }
  ]
}`,
      };

    case 'customerReply':
      return {
        system: SHARED_POLICY_SYSTEM,
        maxTokens: 800,
        user: `Draft a polite, clear, constructive Etsy Messages reply to the customer message below.
Rules:
- Acknowledge the buyer's concern empathetically without admitting fault prematurely or violating Etsy Purchase Protection norms.
- Keep the tone professional, calm, and solution-oriented.

Customer Message:
"""
${inputs.customerMessage}
"""
Situation Context: ${inputs.context || 'General buyer inquiry'}
Desired Tone: ${inputs.tone || 'Warm & Empathetic'}

Return strictly this JSON structure:
{
  "reply": "Complete ready-to-send message including greeting and polite sign-off placeholder [Your Name / Shop Name].",
  "internalTip": "1 concise practical tip for the seller (e.g., checking tracking or keeping communication inside Etsy Messages)."
}`,
      };

    case 'pinterest':
      return {
        system: SHARED_POLICY_SYSTEM,
        maxTokens: 1000,
        user: `Create high-CTR Pinterest SEO Pin Titles and Pin Descriptions to promote an Etsy listing on Pinterest.
Rules:
- Generate 5 Pin Titles (each 100 characters or fewer, clear benefit + aesthetic hook).
- Generate 3 Pin Descriptions (each 220-400 characters, natural search keywords, soft call to action to shop on Etsy, 3-5 relevant hashtags max at the end).

Etsy Product / Listing Title: ${inputs.productTitle}
Target Audience: ${inputs.audience || 'Gift shoppers & home/style lovers'}
Key Benefits & Style: ${inputs.benefits || 'Handmade quality, thoughtful gift'}
Seasonal / Occasion Hook: ${inputs.occasion || 'Evergreen'}

Return strictly this JSON structure:
{
  "pinTitles": ["..."],
  "pinDescriptions": ["..."]
}`,
      };
  }
}
