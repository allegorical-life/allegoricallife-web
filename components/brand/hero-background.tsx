import type { CSSProperties } from "react";

import { GROWTH_VIEWBOX, HERO_GROWTH } from "@/lib/hero-growth";

const COLONIES = [
  { id: "theology", className: "hero-colony--theology", emerge: "0s", drift: "34s" },
  { id: "life", className: "hero-colony--life", emerge: "1.1s", drift: "29s" },
  { id: "bridge", className: "hero-colony--bridge", emerge: "2.2s", drift: "38s" },
] as const;

type CssVars = CSSProperties & Record<`--${string}`, string | number>;

/**
 * Decorative hero background: "emergence".
 *
 * Soft translucent colonies of the two pillar colors (and the cobalt between
 * them) bloom out from small seeds, while a branching network grows upward from
 * the bottom edge, drawn in the bridge gradient (indigo, through cobalt, to
 * viridian). The network draws itself once and then rests; only the colonies
 * keep drifting, slowly. Everything is aria-hidden, ignores the pointer, is
 * hidden in print, and holds still (fully grown) for visitors who prefer
 * reduced motion. Server-rendered: no client JavaScript.
 */
export function HeroBackground() {
  const { branches, nodes } = HERO_GROWTH;

  return (
    <div
      aria-hidden
      data-testid="hero-background"
      className="hero-bg pointer-events-none absolute inset-0 -z-10 overflow-hidden print:hidden"
    >
      {COLONIES.map((c) => (
        <div
          key={c.id}
          className={`hero-colony ${c.className}`}
          style={{ "--emerge-delay": c.emerge } as CssVars}
        >
          <span style={{ "--drift-dur": c.drift } as CssVars} />
        </div>
      ))}

      <svg
        viewBox={`0 0 ${GROWTH_VIEWBOX.width} ${GROWTH_VIEWBOX.height}`}
        preserveAspectRatio="xMidYMax slice"
        className="hero-growth absolute inset-0 size-full"
        focusable="false"
      >
        <defs>
          {/* Domestication (indigo) -> taming (cobalt) -> feralization (viridian), left to right. */}
          <linearGradient
            id="hero-bridge-stroke"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2={GROWTH_VIEWBOX.width}
            y2="0"
          >
            <stop offset="0" style={{ stopColor: "var(--theology)" }} />
            <stop offset="0.5" style={{ stopColor: "var(--bridge-mid)" }} />
            <stop offset="1" style={{ stopColor: "var(--life)" }} />
          </linearGradient>
        </defs>

        <g fill="none" stroke="url(#hero-bridge-stroke)" strokeLinecap="round" strokeLinejoin="round">
          {branches.map((b, i) => (
            <path
              key={i}
              d={b.d}
              pathLength={1}
              className="hero-branch"
              strokeWidth={b.width}
              style={{ "--delay": `${b.delay}s`, "--dur": `${b.dur}s` } as CssVars}
            />
          ))}
        </g>

        <g fill="url(#hero-bridge-stroke)">
          {nodes.map((n, i) => (
            <circle
              key={i}
              cx={n.x}
              cy={n.y}
              r={n.r}
              className="hero-node"
              style={{ "--delay": `${n.delay}s` } as CssVars}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
