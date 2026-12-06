# Huurbaken brand guide

## Concept

*Huur* (rent) + *baken* (beacon). The mark is a lowercase **h** drawn as a house: the stem is the h's ascender, a gable forms its shoulder, and a brass dot sits in the doorway as the lit window, the beacon that shows owners a safe way through a sale. Two flat shapes and a dot, in the spirit of modern geometric monograms. The site lets real buildings carry the mood (full-bleed photography and an aerial night video that plays as you scroll) and keeps everything else quiet.

The palette is taken from the same stairwell: plaster walls, enamel, the oil-painted dado (*Ölsockel*), linoleum treads, brass fittings and the ink of a typed name.

## Files

| File | Use |
| --- | --- |
| `logo.svg` | Mark and wordmark, wordmark outlined to paths (Satoshi Bold). Primary logo on light backgrounds. |
| `logo-mark.svg` | Mark only, for avatars and tight spaces. |
| `favicon.svg` | Heavier version of the mark that still reads at 16 px; the stem turns enamel in dark browser themes. |
| `favicon.ico` | 16, 32 and 48 px PNG-in-ICO. |

**Lockup.** The wordmark is scaled so the ascender of its "h" runs exactly from the top of the stem to the baseline; mark and wordmark share one top and one baseline. On the site both are drawn as a single SVG (`components/Logo.tsx`), so they cannot drift apart. The gable runs from Messing Licht (`#C8963F`) to Linoleum; on dark backgrounds only the stem and wordmark turn Emaille.

## Colour

| Token | Hex | Role |
| --- | --- | --- |
| Putz (plaster) | `#ECE8DF` | Page background |
| Emaille (enamel) | `#F8F6F0` | Raised surfaces, text on dark |
| Tinte (ink) | `#1C2326` | Body text, footer |
| Sockel (stairwell dado) | `#2D4852` | Dark bands, mark, focus of the brand |
| Linoleum | `#9E3F2C` | Primary buttons, step numbers, errors. One per view where possible. |
| Messing (brass) | `#B48A3C` | The loader line and thin accent rules on the site. Decorative only, never for body text. |
| Messing Licht (light brass) | `#C8963F` | The beacon dot and the top of the gable gradient in the logo and favicon. |

Contrast: Emaille text on Linoleum is about 6.5:1; Tinte on Putz is above 14:1.

## Type

| Font | Role |
| --- | --- |
| **Newsreader** 400/500, 400 italic | Headlines, large numerals |
| **Satoshi** 400/500/700 | Wordmark (700, outlined), interface and body text, 17 px base, measure under 75 characters |
| Courier New (system) | Small labels and menu numbers only |

Both are self-hosted: Newsreader through `@fontsource`, Satoshi (Indian Type Foundry, free for commercial use via Fontshare) through `next/font/local`. No runtime calls to a font CDN.

## Do

- Keep the call to action visible: one primary button per view, in Linoleum.
- Use hairline rules and plain lists to structure content, like a building directory.
- Write in short, direct sentences. Dutch in the formal *u* form.
- Mark unknown company details as visible placeholders, e.g. `[Adres volgt]`.

## Don't

- Add stock trust signals: ratings, customer counts, years in business.
- Publish a testimonial that is not a real client's words, used with their consent. The placeholder quotes in the dictionaries carry `placeholder: true` and only render in development.
- Put the mark's brass on text, or use brass for large fills.
- Add icon grids. Rounded cards are kept to two places: the stacking cards of the approach section and the testimonial deck.
- Let motion get in the way: no animation on the inquiry form, a call to action always within reach (when the hero's halves scroll away, the header and phone dock still carry one), and everything off under `prefers-reduced-motion`.
