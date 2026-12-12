#!/usr/bin/env node
/**
 * Verifies WCAG 2.x contrast for every brand/neutral token pairing in both
 * themes, reading the real tokens from app/globals.css.
 *
 *   text      >= 4.5:1  (small text)
 *   large     >= 3.0:1  (>= 24px, or 18.66px bold; gradient hero text)
 *   graphic   >= 3.0:1  (icons, chart marks, focus ring, tier markers)
 *
 * Exits non-zero if any pairing fails, so it can gate CI.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "app/globals.css"), "utf8");

/** Collect custom properties declared inside a top-level `selector { ... }`. */
function block(selector) {
  const start = css.indexOf(`\n${selector} {`);
  if (start === -1) throw new Error(`Selector not found: ${selector}`);
  let depth = 0;
  let i = css.indexOf("{", start);
  const open = i;
  for (; i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) break;
  }
  const body = css.slice(open + 1, i);
  const vars = {};
  for (const m of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    vars[m[1]] = m[2].trim().replace(/\/\*.*?\*\//g, "").trim();
  }
  return vars;
}

// Aliases (tier-3a/3b) are declared on every scope root so they re-resolve per theme.
const derived = block(":root,\n.light,\n.dark");
const light = { ...block(":root,\n.light"), ...derived };
const dark = { ...light, ...block(".dark"), ...derived };

function resolve(vars, value, depth = 0) {
  if (depth > 10) throw new Error(`var() cycle at ${value}`);
  const m = value.match(/^var\((--[\w-]+)\)$/);
  return m ? resolve(vars, vars[m[1]], depth + 1) : value;
}

/** Parse #rrggbb or rgb(r g b / a) into [r, g, b, a]. */
function parse(value) {
  const hex = value.match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  const rgb = value.match(
    /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:\s*[/,]\s*([\d.]+))?\s*\)$/,
  );
  if (rgb) return [+rgb[1], +rgb[2], +rgb[3], rgb[4] === undefined ? 1 : +rgb[4]];
  throw new Error(`Unsupported color: ${value}`);
}

function over(fg, bg) {
  const a = fg[3];
  return [0, 1, 2].map((i) => Math.round(fg[i] * a + bg[i] * (1 - a))).concat(1);
}

function luminance([r, g, b]) {
  const f = (c) => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const TIERS = ["1", "2", "3a", "3b", "4"];

function pairs() {
  const p = [];
  const text = (fg, bg, label) => p.push({ kind: "text", fg, bg, min: 4.5, label });
  const large = (fg, bg, label) => p.push({ kind: "large", fg, bg, min: 3, label });
  const graphic = (fg, bg, label) => p.push({ kind: "graphic", fg, bg, min: 3, label });

  for (const s of ["background", "card", "muted"]) {
    text("foreground", s, `foreground on ${s}`);
    text("muted-foreground", s, `muted-foreground on ${s}`);
  }
  text("card-foreground", "card", "card-foreground on card");
  text("primary-foreground", "primary", "primary-foreground on primary");
  text("accent-foreground", "accent", "accent-foreground on accent");
  graphic("ring", "background", "focus ring on background");
  graphic("ring", "card", "focus ring on card");

  for (const pillar of ["life", "theology"]) {
    for (const s of ["background", "card"]) {
      text(`${pillar}-text`, s, `${pillar}-text on ${s}`);
      text(`${pillar}-text`, `${pillar}-tint@${s}`, `${pillar}-text on ${pillar}-tint over ${s}`);
      large(pillar, s, `${pillar} (large text) on ${s}`);
      graphic(pillar, s, `${pillar} (graphic) on ${s}`);
    }
    text(`${pillar}-on-fill`, `${pillar}-fill`, `${pillar}-on-fill on ${pillar}-fill`);
  }
  for (const s of ["background", "card"]) {
    large("bridge-mid", s, `bridge-mid (large text) on ${s}`);
    graphic("bridge-mid", s, `bridge-mid (graphic) on ${s}`);
  }

  for (const t of TIERS) {
    for (const s of ["background", "card"]) {
      text(`tier-${t}-text`, s, `tier-${t}-text on ${s}`);
      graphic(`tier-${t}`, s, `tier-${t} (graphic) on ${s}`);
    }
    text(`tier-${t}-on-fill`, `tier-${t}-fill`, `tier-${t}-on-fill on tier-${t}-fill`);
  }
  return p;
}

function colorOf(vars, name) {
  // "name@surface" means a tint token composited over that surface.
  const [token, surface] = name.split("@");
  const c = parse(resolve(vars, vars[`--${token}`]));
  if (!surface) return c;
  return over(c, parse(resolve(vars, vars[`--${surface}`])));
}

let failures = 0;
for (const [mode, vars] of [
  ["light", light],
  ["dark", dark],
]) {
  console.log(`\n== ${mode} ==`);
  for (const { kind, fg, bg, min, label } of pairs()) {
    // A tint background sits on a surface; composite it for accurate ratios.
    const bgColor = bg.includes("@") ? colorOf(vars, bg) : colorOf(vars, bg);
    const fgColor = colorOf(vars, fg);
    const r = ratio(fgColor, bgColor);
    const ok = r >= min;
    if (!ok) failures++;
    console.log(
      `${ok ? "PASS" : "FAIL"}  ${r.toFixed(2).padStart(5)}  (>= ${min})  ${kind.padEnd(7)} ${label}`,
    );
  }
}

console.log(`\n${failures === 0 ? "All pairings pass." : `${failures} pairing(s) FAILED.`}`);
process.exit(failures === 0 ? 0 : 1);
