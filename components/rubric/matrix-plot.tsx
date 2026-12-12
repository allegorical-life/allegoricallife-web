"use client";

import { useId } from "react";

import { getTier } from "@/lib/rubric/rubric";
import { tierFromTotals } from "@/lib/rubric/score";
import type { TierId } from "@/lib/rubric/types";
import { cn } from "@/lib/utils";

import { TIER_STYLES } from "./tier-styles";
import { TierChip } from "./tier-badge";

export interface MatrixPoint {
  id: string;
  /** Short mark shown inside the marker (e.g. "A"); omit for a lone point. */
  mark?: string;
  label: string;
  horizontal: number;
  vertical: number;
  /** Final tier after the floor rule. */
  tier: TierId;
  tierByTotals: TierId;
}

interface MatrixPlotProps {
  points: MatrixPoint[];
  className?: string;
}

// Geometry (SVG user units). 16 x 16 cells, one per total value 0..15.
const CELL = 18;
const N = 16;
const LEFT = 44;
const TOP = 12;
const SIZE = CELL * N;
const W = LEFT + SIZE + 12;
const H = TOP + SIZE + 44;

const cx = (h: number) => LEFT + h * CELL + CELL / 2;
const cy = (v: number) => TOP + (N - 1 - v) * CELL + CELL / 2;

/** Where the tier floor pushes a point: the nearest cell inside the final tier's zone. */
function floorTarget(p: MatrixPoint): { h: number; v: number } {
  const needsHighH = p.tier === "3A" || p.tier === "4";
  const needsHighV = p.tier === "3B" || p.tier === "4";
  return {
    h: needsHighH ? Math.max(p.horizontal, 11) : p.horizontal,
    v: needsHighV ? Math.max(p.vertical, 11) : p.vertical,
  };
}

const ZONE_LABELS: { tier: TierId; h: number; v: number }[] = [
  { tier: "1", h: 2.5, v: 2.5 },
  { tier: "2", h: 8, v: 8 },
  { tier: "3A", h: 13, v: 5 },
  { tier: "3B", h: 5, v: 13 },
  { tier: "4", h: 13, v: 13 },
];

/**
 * The two-axis tier map (Table A3): Horizontal total across, Vertical total up.
 * Zones are shaded per tier and labeled in text, so color is never the only
 * cue. Markers are 12px with a 2px surface ring. When a floor rule raises the
 * tier, a dashed arrow shows the move into the final tier's zone.
 */
export function MatrixPlot({ points, className }: MatrixPlotProps) {
  // Unique per instance: the plot can be mounted twice (desktop rail and mobile
  // sheet), and url(#id) must not resolve into a hidden copy.
  const arrowId = `floor-arrow-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  // Offset markers that share a cell so none hides another.
  const seen = new Map<string, number>();
  const placed = points.map((p) => {
    const key = `${p.horizontal},${p.vertical}`;
    const n = seen.get(key) ?? 0;
    seen.set(key, n + 1);
    const angle = (n * Math.PI) / 2;
    return { p, dx: n === 0 ? 0 : Math.cos(angle) * 7, dy: n === 0 ? 0 : Math.sin(angle) * 7 };
  });

  const summary = points
    .map(
      (p) =>
        `${p.label}: Horizontal ${p.horizontal}, Vertical ${p.vertical}, ${getTier(p.tier).label}${
          p.tier !== p.tierByTotals ? " (raised by a floor rule)" : ""
        }`,
    )
    .join("; ");

  return (
    <figure className={cn("w-full", className)}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Tier map. ${summary || "No system scored yet."}`}
        className="h-auto w-full"
      >
        <defs>
          <marker
            id={arrowId}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L10 5 L0 10 z" fill="var(--foreground)" />
          </marker>
        </defs>

        {/* Zones: one cell per (H, V) total, tinted by its tier. */}
        {Array.from({ length: N * N }, (_, i) => {
          const h = i % N;
          const v = Math.floor(i / N);
          const tier = tierFromTotals(h, v);
          return (
            <rect
              key={i}
              x={LEFT + h * CELL}
              y={TOP + (N - 1 - v) * CELL}
              width={CELL}
              height={CELL}
              fill={TIER_STYLES[tier].zoneVar}
              fillOpacity={0.2}
              stroke="var(--card)"
              strokeWidth={0.75}
            />
          );
        })}

        {/* Threshold lines at 5|6 and 10|11 on both axes. */}
        {[6, 11].map((t) => (
          <g key={t} stroke="var(--foreground)" strokeOpacity={0.35} strokeWidth={1}>
            <line x1={LEFT + t * CELL} x2={LEFT + t * CELL} y1={TOP} y2={TOP + SIZE} />
            <line x1={LEFT} x2={LEFT + SIZE} y1={TOP + (N - t) * CELL} y2={TOP + (N - t) * CELL} />
          </g>
        ))}
        <rect
          x={LEFT}
          y={TOP}
          width={SIZE}
          height={SIZE}
          fill="none"
          stroke="var(--border)"
          strokeWidth={1}
        />

        {/* Zone labels */}
        {ZONE_LABELS.map(({ tier, h, v }) => (
          <text
            key={tier}
            x={LEFT + h * CELL + CELL / 2}
            y={TOP + (N - 1 - v) * CELL + CELL / 2}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={11}
            fontWeight={600}
            fill="var(--foreground)"
            fillOpacity={0.85}
          >
            {getTier(tier).label.replace("Tier ", "T")}
          </text>
        ))}

        {/* Axis ticks and titles */}
        {[0, 5, 10, 15].map((t) => (
          <g key={t} fontSize={10} fill="var(--muted-foreground)">
            <text x={cx(t)} y={TOP + SIZE + 13} textAnchor="middle">
              {t}
            </text>
            <text x={LEFT - 7} y={cy(t)} textAnchor="end" dominantBaseline="central">
              {t}
            </text>
          </g>
        ))}
        <text
          x={LEFT + SIZE / 2}
          y={TOP + SIZE + 33}
          textAnchor="middle"
          fontSize={11}
          fontWeight={600}
          fill="var(--life-text)"
        >
          Horizontal total (Allegorical Life) →
        </text>
        <text
          transform={`translate(11 ${TOP + SIZE / 2}) rotate(-90)`}
          textAnchor="middle"
          fontSize={11}
          fontWeight={600}
          fill="var(--theology-text)"
        >
          Vertical total (Allegorical Theology) →
        </text>

        {/* Floor-rule moves */}
        {placed.map(({ p, dx, dy }) => {
          if (p.tier === p.tierByTotals) return null;
          const t = floorTarget(p);
          return (
            <line
              key={`${p.id}-arrow`}
              x1={cx(p.horizontal) + dx}
              y1={cy(p.vertical) + dy}
              x2={cx(t.h)}
              y2={cy(t.v)}
              stroke="var(--foreground)"
              strokeWidth={1.5}
              strokeDasharray="4 3"
              markerEnd={`url(#${arrowId})`}
            />
          );
        })}

        {/* Markers */}
        {placed.map(({ p, dx, dy }) => (
          <g key={p.id} transform={`translate(${cx(p.horizontal) + dx} ${cy(p.vertical) + dy})`}>
            <title>{`${p.label}: Horizontal ${p.horizontal}, Vertical ${p.vertical}, ${getTier(p.tier).label}`}</title>
            <circle r={9} fill="var(--foreground)" stroke="var(--card)" strokeWidth={2} />
            {p.mark ? (
              <text
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={10}
                fontWeight={700}
                fill="var(--background)"
              >
                {p.mark}
              </text>
            ) : (
              <circle r={3} fill="var(--background)" />
            )}
          </g>
        ))}
      </svg>

      {points.length > 1 ? (
        <figcaption className="mt-3">
          <ul className="grid gap-2 text-sm">
            {points.map((p) => (
              <li key={p.id} className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-foreground text-[10px] font-bold text-background"
                >
                  {p.mark}
                </span>
                <span className="min-w-0 flex-1">{p.label}</span>
                <TierChip tier={p.tier} />
              </li>
            ))}
          </ul>
        </figcaption>
      ) : null}
    </figure>
  );
}
