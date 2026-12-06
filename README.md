# Huurbaken

Lead-generation website for Huurbaken, a (fictional) German company that buys rented homes and buildings directly from their owners, with the tenants staying in place.

**Live:** https://huurbaken-red.vercel.app (Dutch at `/nl`, English at `/en`)

## Design concept

The site is built around the *Klingeltableau*, the brass doorbell panel at the entrance of every German apartment building: the owner sets the number of homes, the panel gains or loses nameplates, and the count is carried into the inquiry form. Colours come from the same stairwell (plaster, enamel nameplates, the oil-painted dado, linoleum, brass) and the type pairs Newsreader headlines with Public Sans text. Everything around the panel is deliberately plain: ruled lists, no card grids, no stock trust signals, one motion moment.

Brand files, colours and fonts: [`/brand`](brand/brand-guide.md).

## Stack

- Next.js 16 (App Router), TypeScript strict, server components by default
- Tailwind CSS 4
- Zod 4 (one schema for client and server validation)
- `@fontsource/newsreader`, `@fontsource/public-sans` (self-hosted fonts)
- Resend REST API for lead email (no SDK)

## Structure

```
app/
  [lang]/                 nl | en, statically generated
    page.tsx              home
    how-it-works/  property-types/  about/  request-an-offer/  privacy/
    layout.tsx            html lang, header, footer, Organization JSON-LD
  api/inquiry/route.ts    validates, spam checks, delivers lead
  sitemap.ts  robots.ts
components/
  DoorbellPanel.tsx       interactive hero panel (client)
  InquiryForm.tsx         3-step form (client)
  sections.tsx            homepage sections, reused by inner pages
lib/
  i18n.ts                 locales, typed dictionary, URL helper
  inquiry.ts              shared Zod schema and types
  leads/                  delivery adapter (Resend or demo), lead reference
messages/nl.json, en.json dictionaries (types derive from nl.json)
brand/                    logo, favicon, brand guide
```

## Lead delivery

The form posts to `/api/inquiry`. The server re-validates with the same Zod schema, rejects submissions that fill the honeypot field or arrive less than 4 seconds after the form was opened, generates a reference such as `HB-20261207-4F2A`, and hands the lead to `lib/leads`.

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Resend API key. Server only. |
| `LEAD_TO_EMAIL` | Where leads go. Comma-separate for several addresses. |
| `LEAD_FROM_EMAIL` | Optional sender, e.g. `Huurbaken <leads@yourdomain.de>`. Defaults to Resend's test sender. |
| `NEXT_PUBLIC_SITE_URL` | Optional canonical base URL. Defaults to the Vercel URL above. |

- **Email mode:** with `RESEND_API_KEY` and `LEAD_TO_EMAIL` set, each lead is emailed with the owner's address as reply-to.
- **Demo mode:** without them, the lead is written to the server log and the success screen says plainly that this is a demonstration and nothing was sent. **The live deployment currently runs in demo mode.**

Responses are JSON: `200 {ok:true, reference, mode}`, or `422 invalid`, `429 too_fast`, `400 rejected`, `502 delivery`.

## Local setup

```bash
npm install
npm run dev          # http://localhost:3000 → redirects to /nl
npm run build && npm run lint
```

Copy the variables above into `.env.local` to test email delivery.

## How the generic look was avoided

- One idea rooted in the subject (the doorbell panel) instead of a generic "premium real estate" look; no forest green, ivory or brass-on-everything.
- No eyebrow labels, highlighted words, gradient washes, icon grids, card stacks or scroll-triggered fades. Numbers only appear on real sequences (the process steps).
- No invented proof: no prices, volumes, ratings, testimonials, addresses or legal entity. Unknown details are visible placeholders.
- The trust argument is the actual law (§ 566 BGB, quoted in German and linked to the official text) with a clear disclaimer.
- Dutch copy written in the formal *u* form with consistent terms (*verhuurde woning, huurders, eigenaar, bod*).
- Code assistance was used during the build; every page, string and interaction was reviewed and tested by hand.

## Known limitations

- The live site runs in demo mode until Resend credentials are added in Vercel.
- Company details (legal form, address, phone, email) are placeholders.
- URLs use the same English slugs in both languages (`/nl/how-it-works`).
- No rate limiting beyond the honeypot and minimum fill time.
- The privacy text is a reasonable draft, not reviewed by a lawyer.
