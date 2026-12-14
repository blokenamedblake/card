# b.seven style guide

**Purpose:** one look for everything Blake (Bazza Seven) makes: sites, apps, tools, videos, docs.
**Audience:** Blake, and any person or AI that builds for b.seven.
**Live version:** `brand/index.html` (swatches read the real token file).
**Homepage:** https://blokenamedblake.github.io/ (repo `blokenamedblake.github.io`).

NOTE: The one source of truth is `brand/b7-tokens.css`. This document explains it. If they disagree, the CSS file wins.

---

## 1. The idea

b.seven is an 80s arcade cabinet at night.

- Black CRT, Miami blue glow, hot pink accents, pixel type, scanlines.
- The business card (design E, `C:\Claude\Projects\BusinessCard\BRAND.md`) is the source of truth.
- Calm, never loud: a sunset over a neon grid, not a boss fight.
- A little worn: scanlines, vignette, a faint flicker. Charming, never broken.
- Music is nearby, but off until you INSERT COIN.

**Feel words:** arcade at night, calm neon, retro, playful, a little worn, never loud.

## 2. The cabinet (homepage scene)

No people. No story. A pixel sunset inside a CRT.

| Part | Look | Token |
|---|---|---|
| Sky | Dithered gradient, chunky pixels, stars at night | `--b7-sky-1` to `--b7-sky-5` |
| Striped sun | Gold to pink, dark stripes sliding down. A silver moon at night | `--b7-sun-top`, `--b7-sun-bottom` |
| Mountains | Two pixel ridges, neon top edge | `--b7-ridge`, `--b7-ridge-edge` |
| Grid | Neon perspective grid rolling toward you | `--b7-grid` |
| Glass | Bezel, rounded screen, scanlines, vignette | `--b7-bezel`, `--b7-crt`, `--b7-scanlines` |
| Game words | 1UP, HI-SCORE 999999, STAGE, INSERT COIN, SELECT GAME, GAME OVER? NEVER. | `--b7-hud`, `--b7-ui`, `--b7-name` |

Interaction:
1. Opens at night. The sun rises to dawn.
2. Tap the sky (or the STAGE label, or press T): dawn, day, dusk, night.
3. The mouse moves the vanishing point a little.
4. INSERT COIN: coin blip, then a slow synth pad. Tap again to pause.
5. HI-SCORE hides the contact link ("ENTER INITIALS").
6. SELECT GAME opens the projects menu. Each project has a product page.

NOTE: Words, projects and the theme live in `site.json` on the homepage repo. Edit them at `/admin.html`. No code, no AI.

## 3. Logo

- **Mark:** `brand/b7-mark.svg`. A sun rising with **seven rays**. Use for app icons, favicon, avatars.
- **Wordmark:** "B.SEVEN" in Press Start 2P, white, blue glow, pink 3 px offset shadow (`--b7-name`). Class `.b7-wordmark`.
- Minimum mark size: 24 px. Keep clear space of one ray length on every side.

CAUTION: Do not stretch, outline or recolour the mark outside the palette.

## 4. Colour

### 4.1 Paint pots (raw colours)

| Token | Hex | Use |
|---|---|---|
| `--b7-ink` | #0B0B0F | Near black. Default background. |
| `--b7-night` | #1B1435 | Pre-dawn sky |
| `--b7-dusk` | #4A2C6E | Violet haze |
| `--b7-pink` | #F0508C | Main accent. Existing brand pink. |
| `--b7-coral` | #FF7A6B | First light, errors |
| `--b7-amber` | #FFB45C | Sun glow, warnings |
| `--b7-gold` | #FFD23F | Highlights, badges |
| `--b7-cream` | #F6E9D2 | Text on dark, paper |
| `--b7-blue` | #2FB4D6 | Miami blue. Second accent. |
| `--b7-mint` | #5EFFC4 | Screens and glow only |
| `--b7-teal` | #1F6F78 | Deep water |
| `--b7-moss` | #3F7D5C | Plants, success |
| `--b7-silver` | #C0C4CC | Chrome, soft text |

### 4.2 Jobs (use these in projects)

| Token | Default | Job |
|---|---|---|
| `--b7-bg` | ink | Page background |
| `--b7-surface` / `--b7-surface-2` | #17132A / #221C3D | Cards, panels, hover |
| `--b7-text` / `-soft` / `-faint` | cream / silver / #8C86A3 | Text levels |
| `--b7-accent` | pink | Main action, links |
| `--b7-accent-2` | blue | Second action, focus ring |
| `--b7-highlight` | gold | Small wins, badges |
| `--b7-glow` | amber | Halos, warm light |
| `--b7-screen` | mint | Anything shown "on a screen" |
| `--b7-line` | cream 14% | Borders, dividers |
| `--b7-good` / `-warn` / `-bad` | moss / amber / coral | Status |

### 4.3 Rules

1. Use the **job** names in projects. Never paste a hex code.
2. Use one pink hero thing per screen.
3. Do not put pink text on blue, or neon on neon.
4. Body text is cream on ink, or ink on cream (paper theme). Both pass WCAG AA.

## 5. Time of day (themes)

Put one attribute on `<html>`. Dawn is the default.

| Value | Mood | Sky | Glow |
|---|---|---|---|
| `dawn` | The sunrise. Default. | indigo to peach, Miami-blue sea | amber |
| `day` | Clear and easy | Miami blue to warm cream | gold |
| `dusk` | Warm and loud-quiet | plum, hot pink, orange | pink |
| `night` | Stars, moon | deep navy | blue |

Each mode sets the `--b7-scene-*` tokens (sky, sea, light, clouds, petals) and `--b7-sun-height`.

## 5.1 Themes (one switch changes the whole look)

Set `data-b7-theme` on `<html>`. The homepage admin has a dropdown for it.

| Theme | Look |
|---|---|
| `arcade` (default) | Night CRT, neon, pixel type. The card look. |
| `sunrise` | Soft 90s anime pastels, rounded type, gentle scanlines. |
| `paper` | Light, for print, forms and long documents. |

NOTE: Apps keep their own look for now. A relaunch of each app is up to that project.

## 6. Type

| Role | Font | Token | Use |
|---|---|---|---|
| Display | Press Start 2P | `--b7-font-display` | Names, headings, buttons. UPPER CASE (except the name on the card). |
| Body | VT323 | `--b7-font-body` | Everything on the screen. Miami blue with a soft glow. |
| Pixel | Press Start 2P | `--b7-font-pixel` | Tiny labels: 1UP, HI-SCORE. |
| Screen | VT323 | `--b7-font-mono` | Stats, code. |
| Reading | Nunito | `--b7-font-read` | Long documents and forms only (Paper theme). |

Sizes: `--b7-text-xs` to `--b7-text-xl`, plus `--b7-text-hero` for the wordmark. Line height 1.6.

Fonts are free from Google Fonts. The link is in `--b7-fonts-url` and in section 9.

## 7. Shape, depth, space

- **Corners:** `--b7-radius-sm` 6, `--b7-radius` 14, `--b7-radius-lg` 26. Buttons are pills.
- **Shadow:** `--b7-shadow-cel` is a hard 4 px offset, like a cartoon cel. Use soft shadow only for big floating things.
- **VHS colour split:** `--b7-chroma` (pink left, blue right). Wordmark and big titles only.
- **Space:** 4, 8, 12, 16, 24, 40, 64 px (`--b7-space-1` to `-7`).

## 8. Motion

| Token | Value | Use |
|---|---|---|
| `--b7-ease` | slow in, slow out | Default for everything |
| `--b7-ease-pop` | small overshoot | Taps and hovers only |
| `--b7-fast` / `-med` / `-slow` | 0.25 s / 0.6 s / 2.4 s | UI, reveals, scene changes |
| `--b7-drift` | 40 s | Background loops |

Rules:
1. Nothing snaps. Nothing flashes faster than once a second.
2. Loops are long (40 s and up) and gentle.
3. Every tap gets a small, kind reaction (petals burst, the sky changes).
4. Respect "reduce motion". The tokens do this for you.

WARNING: No autoplay sound. Sound starts only after a tap.

## 9. Use it in a project

### 9.1 Web page (3 lines)

1. Add the fonts and the two brand files to `<head>`:
   ```html
   <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;800&family=Quicksand:wght@500;700&family=Press+Start+2P&family=VT323&display=swap" rel="stylesheet">
   <link rel="stylesheet" href="https://blokenamedblake.github.io/card/brand/b7-tokens.css">
   <link rel="stylesheet" href="https://blokenamedblake.github.io/card/brand/b7-base.css">
   ```
2. Add `class="b7"` (and optional `data-b7-time="dawn"`) to `<html>`.
3. Optional: put `<div class="b7-wear"></div>` last in `<body>` for grain and vignette.

Ready-made classes in `b7-base.css`: `.b7-wordmark`, `.b7-retro` (VHS colour split), `.b7-h1` to `.b7-h3`, `.b7-pixel`, `.b7-mono`, `.b7-card`, `.b7-btn` (`--alt`, `--ghost`), `.b7-chip` (`--hot`), `.b7-rule`, `.b7-sky`, `.b7-wear`, `.b7-faded`.

NOTE: Link to the **hosted** file. Then one edit to `b7-tokens.css` updates every project at once, with no code change and no AI tokens.

### 9.2 Python, Android, Excel

1. Run `python brand/b7_tokens.py` to see every value.
2. Run `python brand/b7_tokens.py --json > b7-tokens.json` for any app.
3. Run `python brand/b7_tokens.py --android > colors.xml` for Android `res/values/`.
4. In Python code: `from b7_tokens import load` then `T = load()`; use `T["b7-accent"]`.
5. Add `--url` to read the live hosted file, `--time night` for another mood.

### 9.3 Video and image tools

Copy hex from section 4.1. For thumbnails, screenshot the homepage at dusk.

## 10. Change the brand later

1. Open `brand/b7-tokens.css`.
2. Change a hex in section 1 (paint pots). Example: `--b7-pink: #F0508C;` → `--b7-pink: #FF5FA2;`.
3. Commit. Wait 1 minute.
4. Every page that links the hosted file now uses the new colour.

CAUTION: Change paint pots, not jobs, unless you want one job to use a different pot.

## 11. Do and don't

**Do**
- Use job names, not hex.
- Leave space. Let the sky breathe.
- Keep one hero accent per screen.
- Use game words: 1UP, INSERT COIN, SAVE GAME, GAME OVER? NEVER.

**Don't**
- Hard-code colours.
- Use fast flashes, shakes or autoplay sound.
- Make the wear look broken (heavy glitch, torn edges, unreadable text).
- Put personal details (phone, address, ID numbers) or keys and tokens in any file. Every repo is public.

## 12. Voice (for the little text there is)

- Short, warm, a bit cheeky. Australian spelling.
- Say less. The picture does the talking.
- Example: "I do computers… and stuff."

## 13. Files

| File | What it is |
|---|---|
| `brand/b7-tokens.css` | **The one source of truth.** Colours, type, space, motion, wear, themes. |
| `brand/b7-base.css` | Ready-made pieces built only from tokens. |
| `brand/b7-mark.svg` | The mark (seven-ray sun). |
| `brand/b7_tokens.py` | Exports tokens to JSON, Android XML, Python dict. |
| `brand/index.html` | Live, clickable style guide. |
| `blokenamedblake.github.io` repo | The homepage (arcade sunset CRT), `site.json` (Blake's words and theme), `admin.html`, `project.html` (product page template). `home/` here redirects to it. |
