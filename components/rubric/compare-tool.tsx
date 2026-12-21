"use client";

import { ArrowRightIcon, CopyIcon, RotateCcwIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { PRESETS } from "@/lib/rubric/presets";
import { formatDepth } from "@/lib/rubric/depth";
import {
  CURRENT_VERSION,
  DIMENSIONS,
  RUBRIC,
  getTier,
  isSupportedVersion,
  resolveVersion,
} from "@/lib/rubric/rubric";
import { scoreSystem, setScore } from "@/lib/rubric/score";
import type { CompleteScores, DimensionId, Level, RubricVersion, Scores } from "@/lib/rubric/types";
import { DIMENSION_IDS } from "@/lib/rubric/types";
import { buildQuery, decodeScores, encodeScores } from "@/lib/rubric/url-state";
import { cn } from "@/lib/utils";

import { MatrixPlot, type MatrixPoint } from "./matrix-plot";
import { TierBadge } from "./tier-badge";
import { VersionNotice } from "./version-notice";

const MARKS = ["A", "B", "C", "D"];
const ORIGINAL: CompleteScores[] = PRESETS.map((p) => p.scores);

/** `c` holds one 10-digit score string per case, comma separated, in preset order. */
function parseColumns(raw: string | null): CompleteScores[] {
  if (!raw) return ORIGINAL;
  const parts = raw.split(",");
  if (parts.length !== PRESETS.length) return ORIGINAL;
  const decoded = parts.map((p) => decodeScores(p));
  if (decoded.some((d) => d === null || DIMENSION_IDS.some((id) => d[id] === null))) return ORIGINAL;
  return decoded as CompleteScores[];
}

const sameScores = (a: CompleteScores, b: CompleteScores) =>
  DIMENSION_IDS.every((id) => a[id] === b[id]);

export function CompareTool() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [linked] = useState(() => searchParams.get("v"));
  const [version, setVersion] = useState<RubricVersion>(() => resolveVersion(linked));
  const [columns, setColumns] = useState<CompleteScores[]>(() =>
    parseColumns(searchParams.get("c")),
  );

  const query = useMemo(() => {
    const p = new URLSearchParams();
    p.set("v", version);
    p.set("c", columns.map((c) => encodeScores(c as Scores)).join(","));
    return p.toString();
  }, [columns, version]);

  const pristine = columns.every((c, i) => sameScores(c, ORIGINAL[i]));

  useEffect(() => {
    const next = pristine && version === CURRENT_VERSION ? pathname : `${pathname}?${query}`;
    const current = `${window.location.pathname}${window.location.search}`;
    if (next !== current) window.history.replaceState(window.history.state, "", next);
  }, [pristine, version, pathname, query]);

  const results = useMemo(() => columns.map((c) => scoreSystem(c)), [columns]);
  const baseline = useMemo(() => ORIGINAL.map((c) => scoreSystem(c)), []);

  const setCell = useCallback((col: number, id: DimensionId, value: Level) => {
    setColumns((cols) =>
      cols.map((c, i) => (i === col ? (setScore(c as Scores, id, value) as CompleteScores) : c)),
    );
  }, []);

  const resetColumn = useCallback((col: number) => {
    setColumns((cols) => cols.map((c, i) => (i === col ? ORIGINAL[i] : c)));
  }, []);

  const resetAll = useCallback(() => setColumns(ORIGINAL), []);

  const copyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${pathname}?${query}`);
      toast.success("Link copied", { description: "It reopens this exact comparison." });
    } catch {
      toast.error("Couldn't copy automatically", {
        description: "The address bar already holds the link.",
      });
    }
  }, [pathname, query]);

  const points: MatrixPoint[] = PRESETS.map((p, i) => ({
    id: p.id,
    mark: MARKS[i],
    label: p.short,
    horizontal: results[i].horizontal,
    vertical: results[i].vertical,
    tier: results[i].tier,
    tierByTotals: results[i].tierByTotals,
  }));

  const horizontal = DIMENSIONS.filter((d) => d.axis === "horizontal");
  const vertical = DIMENSIONS.filter((d) => d.axis === "vertical");

  return (
    <div className="space-y-8">
      {version === CURRENT_VERSION ? null : (
        <VersionNotice version={version} onSwitch={() => setVersion(CURRENT_VERSION)} />
      )}
      {linked !== null && !isSupportedVersion(linked) ? (
        <p role="status" className="rounded-lg border bg-muted px-4 py-3 text-sm">
          This link was made with rubric version {linked}; it is shown against v{version}.
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start">
        <div className="rounded-xl border bg-card p-4 sm:p-5">
          <h2 className="font-serif text-lg font-semibold">Where each case sits</h2>
          <p className="mb-2 text-sm text-muted-foreground">
            Change any score below and watch the marker move. A dashed arrow means a floor rule
            raised that case.
          </p>
          <MatrixPlot points={points} />
        </div>

        <div className="space-y-3">
          <h2 className="font-serif text-lg font-semibold">What to try</h2>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
            <li>
              In <strong className="text-foreground">B</strong>, set Replication vector (H3) to 1.
              The tier stays 3A, because the totals still reach 11, so the floor was never the only
              thing holding it there.
            </li>
            <li>
              In <strong className="text-foreground">D</strong>, set Corrigibility (V1) and
              Observability (V3) to 2. The floor rule stops applying and the tier falls to Tier 2.
            </li>
            <li>
              In <strong className="text-foreground">A</strong>, lower Unsanctioned message board
              (H4) to 1. Horizontal drops below 11 and the incident leaves Tier 4 for Tier 3B.
            </li>
          </ul>
          <div className="flex flex-wrap gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={copyLink}>
              <CopyIcon /> Copy link
            </Button>
            <Button variant="outline" size="sm" onClick={resetAll} disabled={pristine}>
              <RotateCcwIcon /> Reset all to the paper&apos;s scores
            </Button>
          </div>
        </div>
      </div>

      <div
        role="region"
        tabIndex={0}
        aria-label="Comparison table (scrollable)"
        className="overflow-x-auto rounded-xl border bg-card"
      >
        <table className="w-full min-w-[60rem] border-collapse text-left">
          <caption className="sr-only">
            The four Table A4 cases scored on the ten rubric dimensions. Each cell has four buttons,
            0 to 3.
          </caption>
          <thead>
            <tr>
              <th
                scope="col"
                className="sticky left-0 z-10 w-56 bg-card p-3 align-bottom text-sm font-semibold"
              >
                Dimension
              </th>
              {PRESETS.map((p, i) => {
                const r = results[i];
                const changed = r.tier !== baseline[i].tier;
                const edits = DIMENSION_IDS.filter((id) => columns[i][id] !== ORIGINAL[i][id]).length;
                return (
                  <th key={p.id} scope="col" className="w-60 border-l p-3 align-top font-normal">
                    <div className="flex items-start gap-2">
                      <span
                        aria-hidden
                        className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-foreground text-xs font-bold text-background"
                      >
                        {MARKS[i]}
                      </span>
                      <span className="text-sm leading-snug font-semibold">{p.short}</span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {p.kind === "documented" ? "Documented 2026 event" : "Illustrative case"}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2" aria-live="polite">
                      <TierBadge tier={r.tier} />
                      <span className="font-mono text-xs tabular-nums">
                        H {r.horizontal} · V {r.vertical}
                      </span>
                    </div>
                    <p className="mt-1.5 min-h-8 text-xs leading-snug text-muted-foreground">
                      {changed ? (
                        <>
                          Paper: {getTier(baseline[i].tier).label}{" "}
                          <ArrowRightIcon aria-hidden className="inline size-3" />{" "}
                          <strong className="text-foreground">now {getTier(r.tier).label}</strong>
                        </>
                      ) : r.raisedByFloor ? (
                        <>
                          Totals give {getTier(r.tierByTotals).label}; a floor rule raises it.
                        </>
                      ) : (
                        <>Same tier as in the paper.</>
                      )}
                    </p>
                    {version === "1.2" ? null : (
                      <p className="mt-1 text-xs leading-snug text-muted-foreground">
                        Depth (experimental): {formatDepth(p.depth)}
                      </p>
                    )}
                    <div className="mt-1 flex items-center gap-3 text-xs">
                      <Link
                        href={`/rubric?${buildQuery({
                          scores: columns[i],
                          label: p.short,
                          version,
                          depth: p.depth,
                          mode: p.mode,
                        })}`}
                        className="text-theology-text underline underline-offset-4"
                      >
                        Open in rubric
                      </Link>
                      <button
                        type="button"
                        onClick={() => resetColumn(i)}
                        disabled={edits === 0}
                        className="text-muted-foreground underline underline-offset-4 hover:text-foreground disabled:no-underline disabled:opacity-50"
                      >
                        Reset{edits ? ` (${edits})` : ""}
                      </button>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {[
              { axis: "horizontal" as const, dims: horizontal },
              { axis: "vertical" as const, dims: vertical },
            ].map(({ axis, dims }) => (
              <PillarRows
                key={axis}
                axis={axis}
                dims={dims}
                columns={columns}
                onCell={setCell}
              />
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-sm text-muted-foreground">
        Scores for the four cases are the paper author&apos;s judgments from public accounts or
        hypothetical descriptions (Table A4). {RUBRIC.disclaimer}
      </p>
    </div>
  );
}

function PillarRows({
  axis,
  dims,
  columns,
  onCell,
}: {
  axis: "horizontal" | "vertical";
  dims: typeof DIMENSIONS;
  columns: CompleteScores[];
  onCell: (col: number, id: DimensionId, value: Level) => void;
}) {
  const meta = RUBRIC.axes[axis];
  const pillar = axis === "horizontal" ? "life" : "theology";
  return (
    <>
      <tr>
        <th
          scope="colgroup"
          colSpan={PRESETS.length + 1}
          className={cn(
            "border-t px-3 py-2 text-left font-serif text-base font-semibold",
            pillar === "life" ? "bg-life-tint text-life-text" : "bg-theology-tint text-theology-text",
          )}
        >
          {meta.name} <span className="font-sans text-xs font-normal text-foreground">· {meta.subtitle}</span>
        </th>
      </tr>
      {dims.map((d) => (
        <tr key={d.id} className="border-t">
          <th
            scope="row"
            className="sticky left-0 z-10 bg-card p-3 text-left align-top text-sm font-medium"
          >
            <span
              className={cn(
                "mr-2 inline-flex h-5 min-w-8 items-center justify-center rounded px-1 font-mono text-[11px] font-semibold",
                pillar === "life"
                  ? "bg-life-fill text-life-on-fill"
                  : "bg-theology-fill text-theology-on-fill",
              )}
            >
              {d.id}
            </span>
            {d.name}
          </th>
          {PRESETS.map((p, col) => {
            const value = columns[col][d.id];
            const original = p.scores[d.id];
            const idx = DIMENSION_IDS.indexOf(d.id);
            const changed = value !== original;
            return (
              <td key={p.id} className="border-l p-3 align-top">
                <ToggleGroup
                  type="single"
                  value={String(value)}
                  onValueChange={(v) => v && onCell(col, d.id, Number(v) as Level)}
                  aria-label={`${d.name}, ${p.short}`}
                  className="gap-1"
                >
                  {RUBRIC.levels.map((l) => (
                    <ToggleGroupItem
                      key={l.value}
                      value={String(l.value)}
                      aria-label={`${l.value}, ${l.label}`}
                      title={`${l.value}, ${l.label}: ${d.levels[l.value]}`}
                      className={cn(
                        "size-8 min-w-8 rounded-md border border-input font-mono text-sm",
                        pillar === "life"
                          ? "data-[state=on]:border-life-fill data-[state=on]:bg-life-fill data-[state=on]:text-life-on-fill"
                          : "data-[state=on]:border-theology-fill data-[state=on]:bg-theology-fill data-[state=on]:text-theology-on-fill",
                      )}
                    >
                      {l.value}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
                <p className="mt-1.5 text-xs leading-snug text-muted-foreground">
                  {p.notes[idx]}
                  {changed ? (
                    <strong className="text-foreground">
                      {" "}
                      · changed from {original}
                    </strong>
                  ) : null}
                </p>
              </td>
            );
          })}
        </tr>
      ))}
    </>
  );
}
