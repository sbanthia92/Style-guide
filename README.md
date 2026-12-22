# Style guide

One look for all of Shubham's personal sites: black, an orange accent, Space Grotesk, and smooth motion.
Taken from the Five-a-Side Link game. This repo is the single source Claude Code reads and checks against when building a new site.

- **Live guide:** https://shubhambanthia.com/Style-guide/
- **CSS (jsDelivr):** https://cdn.jsdelivr.net/gh/sbanthia92/Style-guide@main/ui.css

## Prompt for new sites

> Follow the style guide at github.com/sbanthia92/Style-guide; read CLAUDE.md and run its check script.

## What's here

| File | What it is |
| --- | --- |
| `ui.css` | Tokens and components. Plain CSS, dark by default with an optional light theme, no build step. |
| `reveal.js` | Optional. Fades `.reveal` elements up on scroll. |
| `theme.js` | Optional. Dark / light toggle; remembers the choice. |
| `index.html` | The style guide page (built only from `ui.css` + `reveal.js`). |
| `CLAUDE.md` | Rules for an AI building a site with this guide. |
| `scripts/check.mjs` | Flags colors, fonts and radii not in the guide. |

## Use it

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400..700&family=JetBrains+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/sbanthia92/Style-guide@main/ui.css">
```

## Check a site

```sh
node scripts/check.mjs path/to/site/src
```

Prints `file:line` and the bad value. Exits 1 on any finding, 0 if clean. Needs Node, no dependencies.

## Changing tokens

Change them in `ui.css` (both the dark `:root` block and the light `:root[data-theme="light"]` block), update the allowed lists in `scripts/check.mjs` and the token block in `index.html`, then push.
Every site that links the jsDelivr URL picks it up (jsDelivr caches `@main` for up to a day).
