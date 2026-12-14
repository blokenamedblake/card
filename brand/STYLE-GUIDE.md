# b.seven style guide

**Purpose:** one look for everything Blake (Bazza Seven) makes: sites, apps, tools, videos, docs.
**Audience:** Blake, and any person or AI that builds for b.seven.
**Live version:** `brand/index.html` (swatches read the real token file).
**Homepage:** https://blokenamedblake.github.io/ (repo `blokenamedblake.github.io`).

NOTE: The one source of truth is `brand/b7-tokens.css`. This document explains it. If they disagree, the CSS file wins.

---

## 1. The idea

b.seven is a slow flight at sunrise.

- Cel-shaded like late-80s and 90s anime: flat shading, ink outlines, big gradient skies.
- Coloured with the card's Miami blue and hot pink, warmed by a dawn sky.
- A little worn, like a favourite tape: soft grain and vignette. Charming, never broken.
- Calm. Slow motion, long loops, lots of sky. Music is nearby, but off until you ask.
- The look comes from **SkyDrift**, Blake's own game: paper plane, floating islands, cel sea, breezes with petals.

**Feel words:** calm, warm, retro, human, a little worn, playful, never loud.

## 2. The drift (homepage scene)

No people. No story. Just the flight.

| Part | Look | Token |
|---|---|---|
| Paper plane | Cream paper, ink edges, two soft ribbons | `--b7-scene-crest` (ribbons) |
| Floating islands | SkyDrift models, cel-shaded, ink outlines | lit by `--b7-scene-light` |
| Sea | Flat cel water, rolling wave lines, glints | `--b7-scene-sea`, `--b7-scene-crest` |
| Sky and haze | Gradient, top to horizon | `--b7-scene-top`, `--b7-scene-hor` |
| Breezes | Dashed wind lines carrying petals | `--b7-scene-petal` |
| Sky life | Toon clouds, lanterns, balloons, cranes, a whale, a glowing star | `--b7-scene-cloud` |

Interaction:
1. The plane follows the mouse (or phone tilt). Left alone, it drifts by itself.
2. Tap or click: the time of day moves on (dawn, day, dusk, night) with a petal burst.
3. The ♪ button starts a soft generated pad. Never autoplay.

NOTE: Models and three.js come from `C:\Claude\Projects\Skydrift`. Copies live in the homepage repo (`lib/`, `models/`).

## 3. Logo

- **Mark:** `brand/b7-mark.svg`. A sun rising with **seven rays**. Use for app icons, favicon, avatars.
- **Wordmark:** "b.seven" in Quicksand 700, lower case, wide spaced (0.2em). The dot is a small glowing sun.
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

Extra theme: `data-b7-theme="paper"` = light version for print, forms and documents. Works on `<html>` or on one box.

## 6. Type

| Role | Font | Token | Use |
|---|---|---|---|
| Display | Quicksand 500/700, wide spaced | `--b7-font-display` | Wordmark, big moments. Max 3 words. |
| Body | Nunito 400/600/800 | `--b7-font-body` | Everything you read. Headings 800. |
| Pixel | Press Start 2P | `--b7-font-pixel` | Tiny labels, game bits. Upper case. |
| Screen | VT323 | `--b7-font-mono` | Stats, code, "screen" text, in mint. |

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
   <link href="https://fonts.googleapis.com/css2?family=Quicksand:wght@300;500;700&family=Nunito:wght@400;600;800&family=Press+Start+2P&family=VT323&display=swap" rel="stylesheet">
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

Copy hex from section 4.1. For thumbnails, screenshot the homepage at dawn and add the wordmark.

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
- Hint at music, nature and chilling.

**Don't**
- Hard-code colours.
- Use fast flashes, shakes or autoplay sound.
- Make the wear look broken (heavy glitch, torn edges, unreadable text).
- Put personal details (address, ID numbers) on any public page.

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
| `blokenamedblake.github.io` repo | The homepage: SkyDrift-style flight, 4 times of day. `home/` here redirects to it. |
