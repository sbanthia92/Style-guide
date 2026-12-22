# CLAUDE.md: building a site with this style guide

This repo is the single source of truth for how Shubham's sites look:
black, one orange accent, Space Grotesk, smooth and subtle motion. Dark (black) by default, with an optional light (white) theme. No navy: only the Five-a-Side Link game keeps that.
When you build or change a site, follow these rules and run the check before you finish.

Live guide: https://shubhambanthia.com/Style-guide/

## 1. Link the CSS

Add this to every page's `<head>`, in this order:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400..700&family=JetBrains+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/sbanthia92/Style-guide@main/ui.css">
```

Or copy `ui.css` into the site and link it locally. Don't edit the copy.

Scroll reveal is optional. If you use `.reveal`, add before `</body>`:

```html
<script src="https://cdn.jsdelivr.net/gh/sbanthia92/Style-guide@main/reveal.js" defer></script>
```

Light / dark toggle is optional. Load `theme.js` in `<head>` **without** `defer` (so the saved theme applies before first paint), and add the button anywhere, usually at the end of the nav:

```html
<script src="https://cdn.jsdelivr.net/gh/sbanthia92/Style-guide@main/theme.js"></script>

<button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch between dark and light theme">
  <svg class="sun" ...></svg>
  <svg class="moon" ...></svg>
</button>
```

The light tokens live in `ui.css` under `:root[data-theme="light"]`. Use tokens everywhere and both themes just work. Don't write `[data-theme="light"]` overrides in site code.

## 2. Rules

- Use only the tokens in `ui.css`: `var(--bg)`, `var(--accent)`, `var(--s4)`, `var(--r)`, and so on.
- Use the components as they are: `.btn` (`.btn-primary`, `.btn-secondary`, `.btn-ghost`), `.card` (`.hover`), `.field`, `label`, `.hint`, `.tag` (`.gold` is the accent tag, now orange), `.note` (`.warn`), `pre`/`code`, `table` (`.num`), `.tabs`, `.nav`, `details`/`summary`, `.skel`, `.reveal`. Layout helpers: `.container`, `.section`, `.row`, `.stack`, `.grid`.
- One accent. Orange (`--accent`) is the only loud color. Use it for the main action and small highlights, not big areas.
- No new colors, fonts or radii. No hex or rgb values in site code: use the tokens.
- No CSS frameworks (no Tailwind, Bootstrap, etc.) and no UI kits that bring their own look.
- Dark is the default. A site may offer the light theme, only through `theme.js` and the `.theme-toggle` button (see below). Never make light the default, and never add other themes.
- Motion stays subtle: use `--ease`, `--fast` and `--slow`. No bounces, spins or big slides. `ui.css` already turns motion off under `prefers-reduced-motion`; keep it that way for anything you add.
- Site-specific CSS is fine for layout (grid, widths, positions). It must still use tokens for color, spacing, radius, font and timing.

## 3. Check before you finish

Run the check on the site's source and fix every finding:

```sh
# from a clone of this repo
node path/to/Style-guide/scripts/check.mjs src

# or without cloning
curl -sL https://cdn.jsdelivr.net/gh/sbanthia92/Style-guide@main/scripts/check.mjs -o /tmp/sg-check.mjs
node /tmp/sg-check.mjs src
```

It scans `.css`, `.html`, `.astro`, `.jsx`, `.tsx` for colors, font families and border radii
that are not in the guide. It exits 1 on any finding. Don't finish while it fails, and don't
silence it by moving values somewhere it can't see.

## Do

- `background: var(--surface); border-radius: var(--r); padding: var(--s5);`
- `<a class="btn btn-primary">` for the one main action, `.btn-secondary` for the rest.
- Use `.card.hover` for clickable cards and `.num` for number columns.
- Keep pages calm: lots of `--bg`, a few `--surface` cards, orange used sparingly.
- Use `color-mix(in srgb, var(--bg) 72%, transparent)` if you need a see-through token color.

## Don't

- `color: #ff00ff;`, `background: rgb(30, 30, 30);` or any raw color.
- `font-family: "Roboto";` or any other font, or extra Google Fonts.
- `border-radius: 6px;` or `999px`. Use `--r-sm`, `--r`, `--r-lg` (or `0` / `50%`).
- A second accent color, gradients across big areas, a light-by-default site, or a hand-rolled light mode.
- Tailwind, Bootstrap or a component library's default theme.
- Editing token values per site. If a token seems wrong, change it here in this repo.
