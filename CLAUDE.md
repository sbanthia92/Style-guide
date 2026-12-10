# CLAUDE.md: building a site with this style guide

This repo is the single source of truth for how Shubham's sites look:
warm black, one gold accent, Inter, smooth and subtle motion. Dark only.
When you build or change a site, follow these rules and run the check before you finish.

Live guide: https://sbanthia92.github.io/Style-guide/

## 1. Link the CSS

Add this to every page's `<head>`, in this order:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;650;700&family=JetBrains+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/sbanthia92/Style-guide@main/ui.css">
```

Or copy `ui.css` into the site and link it locally. Don't edit the copy.

Scroll reveal is optional. If you use `.reveal`, add before `</body>`:

```html
<script src="https://cdn.jsdelivr.net/gh/sbanthia92/Style-guide@main/reveal.js" defer></script>
```

## 2. Rules

- Use only the tokens in `ui.css`: `var(--bg)`, `var(--accent)`, `var(--s4)`, `var(--r)`, and so on.
- Use the components as they are: `.btn` (`.btn-primary`, `.btn-secondary`, `.btn-ghost`), `.card` (`.hover`), `.field`, `label`, `.hint`, `.tag` (`.gold`), `.note` (`.warn`), `pre`/`code`, `table` (`.num`), `.tabs`, `.nav`, `details`/`summary`, `.skel`, `.reveal`. Layout helpers: `.container`, `.section`, `.row`, `.stack`, `.grid`.
- One accent. Gold (`--accent`) is the only loud color. Use it for the main action and small highlights, not big areas.
- No new colors, fonts or radii. No hex or rgb values in site code: use the tokens.
- No CSS frameworks (no Tailwind, Bootstrap, etc.) and no UI kits that bring their own look.
- Dark only. No light theme, no theme toggle.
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
- Keep pages calm: lots of `--bg`, a few `--surface` cards, gold used sparingly.
- Use `color-mix(in srgb, var(--bg) 72%, transparent)` if you need a see-through token color.

## Don't

- `color: #ff00ff;`, `background: rgb(30, 30, 30);` or any raw color.
- `font-family: "Roboto";` or any other font, or extra Google Fonts.
- `border-radius: 6px;` or `999px`. Use `--r-sm`, `--r`, `--r-lg` (or `0` / `50%`).
- A second accent color, gradients across big areas, or a light mode.
- Tailwind, Bootstrap or a component library's default theme.
- Editing token values per site. If a token seems wrong, change it here in this repo.
