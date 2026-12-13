#!/usr/bin/env node
// check.mjs: flags colors, fonts and radii that are not in the style guide.
// Usage: node scripts/check.mjs <files or dirs>
// No dependencies. Exits 1 on any finding, 0 if clean.
//
// Allowed values mirror the tokens in ui.css. Keep them in sync.

import { readFileSync, statSync, readdirSync } from 'node:fs';
import { join, basename, extname } from 'node:path';

const EXTS = new Set(['.css', '.html', '.astro', '.jsx', '.tsx']);
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', '.astro', 'out', 'coverage']);

// Colors from the tokens (normalized).
const COLORS = new Set([
  '#121110', '#1e1c1a', '#272422', '#3b3632', '#efebe6', '#a29b92',
  '#e0b84a', '#6cc08b', '#f0735c',
  'rgba(224,184,74,.14)', 'rgba(0,0,0,.4)', 'rgba(0,0,0,.25)',
  // light theme
  '#f7f4ef', '#ffffff', '#efebe5', '#e6e1da', '#d3ccc2', '#1c1a18', '#6b645c',
  '#a8811a', '#2f8a52', '#c8432b',
  'rgba(168,129,26,.12)', 'rgba(0,0,0,.06)', 'rgba(0,0,0,.08)',
].map(normColor));

// Font families from --font and --mono, plus CSS keywords.
const FONTS = new Set([
  'inter', 'jetbrains mono', 'system-ui', 'sans-serif', 'ui-monospace', 'monospace',
  'inherit', 'initial', 'unset', 'revert', 'revert-layer',
]);

// Radii from the tokens, plus zero, circle and keywords.
const RADII = new Set(['8px', '10px', '14px', '0', '0px', '50%', 'inherit', 'initial', 'unset', 'revert']);

function normColor(c) {
  c = c.toLowerCase().replace(/\s+/g, '');
  if (c.startsWith('#')) {
    let h = c.slice(1);
    if (h.length === 3 || h.length === 4) h = [...h].map(x => x + x).join('');
    if (h.length === 8 && h.endsWith('ff')) h = h.slice(0, 6);
    return '#' + h;
  }
  // rgb/rgba/hsl/hsla: unify separators and number forms
  const m = c.match(/^(rgba?|hsla?)\((.*)\)$/);
  if (!m) return c;
  const fn = m[1].replace(/a$/, '');
  const parts = m[2].split(/[,/]/).filter(Boolean).map(n => {
    if (/^-?[\d.]+$/.test(n)) return String(Number(n));
    return n;
  });
  if (parts.length === 4 && parts[3] === '1') parts.pop();
  return `${fn}a(${parts.join(',')})`;
}

// Blank out attribute values that hold #fragments, not colors (keeps columns).
const ATTR_RE = /\b(href|src|id|for|action|xlink:href|aria-controls|aria-labelledby|data-[\w-]+)\s*=\s*("[^"]*"|'[^']*')/g;
const blank = s => s.replace(ATTR_RE, m => ' '.repeat(m.length));

const HEX_RE = /(?<![\w&#$-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g;
const FUNC_RE = /\b(?:rgba?|hsla?)\(\s*[^()]*\)/gi;
// CSS: value runs to ; } { < > or end of line. JS (camelCase): a quoted string or one bare token.
const CSS_VAL = String.raw`([^;}{<>\n]+)`;
const JS_VAL = String.raw`(\x60[^\x60]*\x60|'[^']*'|"[^"]*"|[^,}\s]+)`;
const FONT_RE = new RegExp(String.raw`font-family\s*:\s*${CSS_VAL}|fontFamily\s*:\s*${JS_VAL}`, 'gi');
const GFONT_RE = /fonts\.googleapis\.com\/css2?\?([^"'\s>]+)/gi;
const RADIUS_RE = new RegExp(String.raw`border(?:-(?:top|bottom|start|end)-(?:left|right|start|end))?-radius\s*:\s*${CSS_VAL}|border(?:Top|Bottom|Start|End)?(?:Left|Right|Start|End)?Radius\s*:\s*${JS_VAL}`, 'g');

// Trim !important and the quotes around a whole value (JS strings, style="...").
const clean = v => v.replace(/!important/, '').trim().replace(/^[`'"]|[`'"]$/g, '').trim();

function checkLine(line, push) {
  const l = blank(line);

  for (const m of l.matchAll(HEX_RE)) {
    if (!COLORS.has(normColor(m[0]))) push(m[0], 'color');
  }
  for (const m of l.matchAll(FUNC_RE)) {
    if (/var\(/.test(m[0])) continue;
    if (!COLORS.has(normColor(m[0]))) push(m[0], 'color');
  }
  for (const m of l.matchAll(FONT_RE)) {
    const v = clean(m[1] ?? m[2]);
    for (let f of v.split(',')) {
      f = f.trim().replace(/^[`'"]+|[`'"]+$/g, '').trim();
      if (!f || f.startsWith('var(') || f.startsWith('${')) continue;
      if (!FONTS.has(f.toLowerCase())) push(f, 'font');
    }
  }
  for (const m of line.matchAll(GFONT_RE)) {
    for (const fam of m[1].split('&')) {
      if (!fam.startsWith('family=')) continue;
      const name = decodeURIComponent(fam.slice(7).split(':')[0]).replace(/\+/g, ' ');
      if (!FONTS.has(name.toLowerCase())) push(name, 'font');
    }
  }
  for (const m of l.matchAll(RADIUS_RE)) {
    const v = clean(m[1] ?? m[2]);
    // split on spaces and "/" but keep var(...) / calc(...) whole
    const tokens = v.match(/(?:var|calc|min|max|clamp)\([^)]*\)+|[^\s/]+/g) || [];
    for (let t of tokens) {
      t = t.replace(/^[`'"]+|[`'"]+$/g, '');
      if (!t || t.startsWith('var(--') || t.startsWith('${')) continue;
      if (/^\d+$/.test(t) && t !== '0') t += 'px'; // JSX numbers mean px
      if (!RADII.has(t.toLowerCase())) push(t, 'radius');
    }
  }
}

function checkFile(file, findings) {
  const text = readFileSync(file, 'utf8');
  text.split(/\r?\n/).forEach((line, i) => {
    checkLine(line, (value, kind) => findings.push({ file, line: i + 1, kind, value }));
  });
}

function walk(p, out) {
  let st;
  try { st = statSync(p); } catch { console.error(`check: not found: ${p}`); process.exitCode = 2; return; }
  if (st.isDirectory()) {
    if (SKIP_DIRS.has(basename(p))) return;
    for (const e of readdirSync(p)) walk(join(p, e), out);
  } else if (EXTS.has(extname(p)) && basename(p) !== 'ui.css') {
    out.push(p);
  }
}

const args = process.argv.slice(2);
if (!args.length) {
  console.error('Usage: node scripts/check.mjs <files or dirs>');
  process.exit(2);
}

const files = [];
for (const a of args) walk(a, files);
const findings = [];
for (const f of files) checkFile(f, findings);

for (const f of findings) console.log(`${f.file}:${f.line}  ${f.kind} not in guide: ${f.value}`);

if (findings.length) {
  console.log(`\n✗ ${findings.length} finding(s) in ${files.length} file(s). Use tokens from ui.css (var(--...)).`);
  process.exit(1);
}
if (process.exitCode === 2) process.exit(2);
console.log(`✓ ${files.length} file(s) clean.`);
process.exit(0);
