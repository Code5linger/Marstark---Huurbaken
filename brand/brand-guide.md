# Huurbaken brand guide

## Concept

*Huur* (rent) + *baken* (beacon). The mark is the gable of a rental building with a lit round attic window throwing two beams of light: a building that shows owners a safe way through a sale. The site's signature is the *Klingeltableau*, the brass doorbell panel beside the entrance of a German apartment building, one bell per home. Everything else stays quiet.

The palette is taken from the same stairwell: plaster walls, enamel nameplates, the oil-painted dado (*Ölsockel*), linoleum treads, brass bell plates and the ink of a typed name.

## Files

| File | Use |
| --- | --- |
| `logo.svg` | Mark and wordmark, wordmark outlined to paths. Primary logo on light backgrounds. |
| `logo-mark.svg` | Mark only, for avatars and tight spaces. |
| `favicon.svg` | Simplified mark (no beams, no door) that still reads at 16 px. |
| `favicon.ico` | 16, 32 and 48 px PNG-in-ICO. |

## Colour

| Token | Hex | Role |
| --- | --- | --- |
| Putz (plaster) | `#ECE8DF` | Page background |
| Emaille (enamel) | `#F8F6F0` | Raised surfaces, nameplates, text on dark |
| Tinte (ink) | `#1C2326` | Body text, footer |
| Sockel (stairwell dado) | `#2D4852` | Dark bands, mark, focus of the brand |
| Linoleum | `#9E3F2C` | Primary buttons, step numbers, errors. One per view where possible. |
| Messing (brass) | `#B48A3C` | The doorbell panel, the beacon, thin accent rules. Decorative only, never for text. |

Contrast: Emaille text on Linoleum is about 6.5:1; Tinte on Putz is above 14:1.

## Type

| Font | Role |
| --- | --- |
| **Newsreader** 400/500, 400 italic | Headlines, wordmark, large numerals |
| **Public Sans** 400/600/700 | Interface and body text, 17 px base, measure under 75 characters |
| Courier New (system) | Typed names on the doorbell panel only |

Both are self-hosted through `@fontsource`; no network call to Google Fonts.

## Do

- Let the doorbell panel be the one expressive element on a page.
- Use hairline rules and plain lists to structure content, like a building directory.
- Write in short, direct sentences. Dutch in the formal *u* form.
- Mark unknown company details as visible placeholders, e.g. `[Adres volgt]`.

## Don't

- Add stock trust signals: ratings, customer counts, testimonials, years in business.
- Put the mark's brass on text, or use brass for large fills outside the panel.
- Add uppercase eyebrow labels, gradient washes, icon grids or rounded card stacks.
- Animate sections on scroll. The panel is the only motion moment, and it respects `prefers-reduced-motion`.
