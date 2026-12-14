# b.seven tap card – rules for anyone changing code

1. `content.js` belongs to Blake. It is written only by `admin.html`. **Never edit, replace or regenerate it in a code change.**
2. New features add their default settings to `config.js` only. `load.js` merges `content.js` over `config.js`, so Blake's values always win and new defaults still appear.
3. Before every push: fetch the latest `main` first (Blake may have published from admin), and never force-push.
4. Bump the `?v=` stamp on script tags (config, common, music, eggs, stats, load) in every HTML file so phones load the new code.
5. `content.js` is loaded with a time stamp, so Blake's edits show immediately.
6. Everything here is public. No secrets, tokens, home address or ID numbers in any file.
