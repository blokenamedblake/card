# b.seven tap card – rules for anyone changing code

1. `content.js` belongs to Blake. It is written only by `admin.html`. **Never edit, replace or regenerate it in a code change.**
2. New features add their default settings to `config.js` only. `load.js` merges `content.js` over `config.js`, so Blake's values always win and new defaults still appear.
3. Before every push: fetch the latest `main` first (Blake may have published from admin), and never force-push.
4. Bump the `?v=` stamp on script tags (config, common, music, eggs, stats, load) in every HTML file so phones load the new code.
5. `content.js` is loaded with a time stamp, so Blake's edits show immediately.
6. Everything here is public. No secrets, tokens, home address or ID numbers in any file.
7. Strip metadata from every new photo, video or voice clip before it is committed (`ffmpeg -i in -map 0 -map_metadata -1 -c copy out`; phones save GPS). Run `python tools/privacy_check.py` before every push. It must show `0 FAIL`.
