# Huurbaken

Lead-generation website for Huurbaken, a (fictional) German company that buys rented homes and buildings directly from their owners, with the tenants staying in place.

**Live:** https://marstark-huurbaken.vercel.app (Dutch at `/nl`, English at `/en`)

## Design concept

One goal drives every page: get property owners to leave their details. The homepage opens on a full-bleed aerial video of a city at night, with the headline and the "Request an offer" button visible immediately. Colours come from a German stairwell (plaster, enamel, the oil-painted dado, linoleum, brass) and the type pairs Newsreader headlines with Satoshi text.

The motion layer serves that concept and the one goal of the site, getting owners to the inquiry form:

- **Opening sequence:** the logo rises in and a brass line fills as the page loads, then the panel lifts away and the hero slides in. About two seconds, first visit per session only, skipped by any click or key, never shown with reduced motion, and a CSS failsafe removes it if scripts fail.
- **Smooth scrolling** (Lenis) synced to GSAP ScrollTrigger.
- **Scroll-scrubbed hero:** on load the headline slides in from the left and the action card from the right. While the hero is pinned, scrolling down plays the video forward and pushes the two halves out to their sides; scrolling up plays it backward and brings them back. The footage ends exactly as both halves leave the screen. The whole file is loaded as a blob so backward seeking stays smooth; phones get a 960 px encode; with reduced motion or Save-Data only the poster frame shows.
- **Scroll-filled statement:** "What Huurbaken does" is one large sentence whose words fill in from faint to solid as you scroll, with small rounded photos opening up between the words.
- **Split-and-flip cards:** on the homepage "What we buy" starts as one Linoleum card; while pinned, scrolling splits it into three and flips each piece to show a group of property types (desktop; plain cards on phones).
- **Transparent header:** no bar at the top; once scrolling, a light veil of the section colour, and the text turns light over dark sections.
- **Problem rows:** "Why rented property is hard to sell" is a list of large rows; with a mouse, pointing at a row pops up a photo that trails the cursor and the row's tags drop in and bounce to rest like things under gravity, then fall through when you leave. On touch screens the tags sit under the text.
- **Stacking cards:** the four promises of the approach section stick one after another; each card shrinks back and dims as the next slides over it.
- **Process rail:** the four steps sit on a rail that fills in Linoleum as you scroll, lighting each step as the fill reaches it (horizontal on desktop, vertical on phones).
- **Testimonial deck:** a fanned deck of quote cards; pointing at or focusing a card straightens it and pushes its neighbours aside. Scrolling plays the same effect without a pointer: the cards fan out from a pile, then a highlight walks across them. A swipeable row on phones. Ships with placeholder quotes that render in development only.
- **Full-screen menu** with large numbered links and a photo that changes per link; Esc closes it, focus stays inside, the page behind is inert.
- **Small motion:** heading lines rise from a mask, photos drift with parallax, and buttons, links and list rows have hover states.

UX rules that the motion follows: the "Request an offer" button is always one tap away (in the header, which hides on scroll down and returns on scroll up, and on phones in a bottom bar that docks only while no other "Request an offer" button is on screen: it stays away during the hero, the closing call to action and the footer). The inquiry form page has no decorative motion. Everything turns off under `prefers-reduced-motion`.

Brand files, colours and fonts: [`/brand`](brand/brand-guide.md).

## Stack

- Next.js 16 (App Router), TypeScript strict, server components by default
- Tailwind CSS 4
- Zod 4 (one schema for client and server validation)
- GSAP 3 (ScrollTrigger, SplitText) and Lenis for motion
- Newsreader via `@fontsource`, Satoshi self-hosted via `next/font/local` (no font CDN at runtime)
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
  motion/                 MotionProvider (Lenis, reveals, parallax), Preloader, HeroZoom (client)
  HeaderBar.tsx           sticky header and full-screen menu (client)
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

- A palette rooted in the subject (a German stairwell) instead of a generic "premium real estate" look; no forest green, ivory or brass-on-everything.
- No highlighted words or icon grids. Numbers only appear on real sequences (the process steps, the approach cards and the menu).
- Photos are CC0 (Unsplash via Wikimedia Commons) and the hero video is free stock from Pexels under the Pexels License (see [`public/media/CREDITS.md`](public/media/CREDITS.md)); no other company's imagery, copy or branding.
- No invented proof: no prices, volumes, ratings, addresses or legal entity, and the testimonial section stays out of production builds until it holds real, consented quotes. Unknown details are visible placeholders.
- The trust argument is the actual law (§ 566 BGB, quoted in German and linked to the official text) with a clear disclaimer.
- Dutch copy written in the formal *u* form with consistent terms (*verhuurde woning, huurders, eigenaar, bod*).
- Code assistance was used during the build; every page, string and interaction was reviewed and tested by hand.

## Known limitations

- The live site runs in demo mode until Resend credentials are added in Vercel.
- Company details (legal form, address, phone, email) are placeholders.
- URLs use the same English slugs in both languages (`/nl/how-it-works`).
- No rate limiting beyond the honeypot and minimum fill time.
- The privacy text is a reasonable draft, not reviewed by a lawyer.
