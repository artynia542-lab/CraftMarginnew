# CraftMargin — Free Etsy Seller Toolkit

Independent pricing calculators, multi-SKU CSV margin planners, and Google Gemini free-tier listing generators for Etsy sellers across the US, UK, Canada, and Europe.

## Architecture Overview

- **Frontend**: Vite + React 19 + TypeScript + Tailwind CSS v4 (builds statically into `dist/`).
- **Serverless API (Vercel Production)**: Node.js Serverless Functions under `api/` (`/api/ai/quota`, `/api/ai/generate`, `/api/contact`, `/api/sitemap`, `/api/robots`) configured via `vercel.json`.
- **Local Dev Server**: `server.ts` (Express + Vite middleware on port `3000`) sharing the exact same handlers in `server/apiHandlers.ts`.
- **AI Integration (`lib/ai.ts`)**: Single wrapper around `@google/genai` reading server-side `GEMINI_API_KEY` and `GEMINI_MODEL` (defaults to free-tier `gemini-4-hydrogen`), enforcing a 5/day per-visitor quota (`server/rateLimiter.ts`).

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a free Gemini API key in Google AI Studio (`https://aistudio.google.com/`).
3. Copy `.env.example` to `.env` and add your server-side key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   GEMINI_MODEL=gemini-4-hydrogen
   ```
4. Start the local server (port `3000`):
   ```bash
   npm run dev
   ```
5. Verify TypeScript and production build locally:
   ```bash
   npm run lint
   npm run build
   ```

## Free Deployment on Vercel (via GitHub)

1. Push this repository to a GitHub repository (make sure `.env` is NOT committed—`.gitignore` already excludes `.env*`).
2. Sign in to Vercel (`https://vercel.com`) with GitHub using the **free Hobby plan**.
3. Click **Add New → Project** and import your GitHub repository.
4. Keep the detected **Vite** settings (`Build Command`: `npm run build`, `Output Directory`: `dist`).
5. Under **Environment Variables**, add:
   - `GEMINI_API_KEY` = your Google AI Studio API key (**keep server-only; never expose in client code**)
   - `GEMINI_MODEL` = `gemini-4-hydrogen` (optional override)
6. Click **Deploy**. Vercel assigns a free `https://your-project.vercel.app` subdomain automatically, and `/sitemap.xml`, `/robots.txt`, `/ads.txt`, and all `/api/*` routes work out of the box.
7. *(Optional)* Once Vercel gives you your `.vercel.app` URL, you can optionally add `SITE_URL=https://your-project.vercel.app` in Vercel Environment Variables and redeploy.

## Optional Post-Launch Configuration (AdSense & Fees)

- **AdSense (`src/config/adsenseConfig.ts` & `public/ads.txt`)**: Keep `enabled: false` and `approved: false` until you obtain real Publisher & Slot IDs and site approval.
- **Contact & Legal (`src/config/siteConfig.ts`)**: Replace the `@example.com` placeholder emails once you configure real support/privacy mailboxes.
- **Etsy Fee Rates (`src/config/etsyFeesConfig.ts`)**: Single editable schedule with `RATES_LAST_UPDATED`.
- **Content Readiness**: Replace or remove the Home testimonials placeholder and expand the 5 article outlines in `src/data/blogOutlines.ts` before applying for AdSense.


## AI provider configuration

CraftMargin supports Google Gemini as the primary AI provider and OpenRouter as an automatic backup. Add `GEMINI_API_KEY` and `OPENROUTER_API_KEY` as server-side Vercel environment variables (never use a `VITE_` prefix). Gemini is attempted first; OpenRouter is used if Gemini is unavailable or returns an authentication, availability, model, or rate-limit error. If only `OPENROUTER_API_KEY` is configured, OpenRouter is used directly. The default OpenRouter model is `openrouter/free`; optionally override it with `OPENROUTER_MODEL`. Free model availability and provider limits may change.
