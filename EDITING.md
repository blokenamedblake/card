# Edit your card

**Easiest: open `https://blokenamedblake.github.io/card/admin.html` on your phone or PC.** Edit, Preview, Publish (it walks you through it).

The manual way is below.

**All words, emails, links and the chosen design are in one file: `config.js`.**

## Change something (2 min, any device)
1. Go to `https://github.com/blokenamedblake/card`.
2. Click `config.js`.
3. Click the **pencil** (Edit).
4. Change the text **between the quotes**. Keep the quotes and commas.
5. Click **Commit changes** → **Commit changes**.
6. Wait about 1 minute. Refresh your page.

## Common edits
| To do this | Change this in config.js |
|---|---|
| Switch design | `design: "d"` → `"a"`, `"b"` or `"c"` |
| Real Google Play link | the `url:` under `links` |
| Add your phone | `phone: "+61 4xx xxx xxx"` |
| Change a "thing I do" | edit a line in `thingsIDo` |
| Hologram colour (A) | `hologram: { colour: "#5ec8ff" }` |
| Hologram colour (D) | `hologramD: { colour: "#F0508C" }` |
| Wall shows as dots (A) | raise `keyThreshold` (e.g. 70) |
| Save button glows at wrong time | change `pointAt` (seconds into greeting) |

## Change the video
1. Replace files in the `media` folder with the same names: `standing.mp4`, `greeting.mp4`, `headshot.jpg`.
2. Easiest: drop new files in `C:\Claude\Projects\BusinessCard\media\` and ask Claude to process and publish them (removes the background and shrinks them for phones).

CAUTION: Everything on this page is public. No home address, no ID numbers.
