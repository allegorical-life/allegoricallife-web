"use client";

import {
  CheckCircle2Icon,
  CopyIcon,
  DownloadIcon,
  FileJsonIcon,
  FileTextIcon,
  PrinterIcon,
  RotateCcwIcon,
  ShieldAlertIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatDepth, isDepthComplete, isDepthEmpty } from "@/lib/rubric/depth";
import { getDimension, getTier } from "@/lib/rubric/rubric";
import { answeredCount, isComplete, scoreSystem, totals } from "@/lib/rubric/score";
import type { DepthState, RubricVersion, Scores } from "@/lib/rubric/types";
import { DIMENSION_IDS } from "@/lib/rubric/types";
import { cn } from "@/lib/utils";

import { Gauge } from "./gauge";
import { MatrixPlot } from "./matrix-plot";
import { TierBadge } from "./tier-badge";

interface SummaryPanelProps {
  scores: Scores;
  version: RubricVersion;
  depth: DepthState;
  onCopyLink: () => void;
  onDownloadMarkdown: () => void;
  onDownloadJson: () => void;
  onPrint: () => void;
  onReset: () => void;
  className?: string;
}

export function SummaryPanel({
  scores,
  version,
  depth,
  onCopyLink,
  onDownloadMarkdown,
  onDownloadJson,
  onPrint,
  onReset,
  className,
}: SummaryPanelProps) {
  const answered = answeredCount(scores);
  const complete = isComplete(scores);
  const result = complete ? scoreSystem(scores) : null;
  const partial = totals(scores);
  const horizontal = result?.horizontal ?? partial.horizontal;
  const vertical = result?.vertical ?? partial.vertical;
  const tier = result ? getTier(result.tier, version) : null;
  const unanswered = DIMENSION_IDS.length - answered;

  const exportDisabledReason = complete ? null : `Score all ${DIMENSION_IDS.length} dimensions first`;

  return (
    <div className={cn("space-y-5", className)}>
      {/* Result */}
      <div
        className={cn(
          "rounded-xl border bg-card p-4 sm:p-5",
          result?.tier === "4" && "border-dual-axis",
        )}
        aria-live="polite"
        aria-atomic="true"
      >
        {result && tier ? (
          <>
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Result
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
              <TierBadge tier={result.tier} size="lg" />
              <h2 className="font-serif text-xl leading-tight font-semibold">{tier.name}</h2>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{tier.plain}</p>
            {result.raisedByFloor ? (
              <p className="mt-3 flex items-start gap-2 rounded-md border bg-muted px-3 py-2 text-sm">
                <ShieldAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>
                  Totals alone give <strong>{getTier(result.tierByTotals).label}</strong>; a floor
                  rule raised this to <strong>{tier.label}</strong>.
                </span>
              </p>
            ) : null}
            <div className="mt-4 border-t pt-3">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                First-line response
              </p>
              <p className="mt-1 text-sm">{tier.response}</p>
            </div>
            {version !== "1.2" && !isDepthEmpty(depth) ? (
              <div className="mt-3 border-t pt-3">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Depth (experimental; does not change the tier)
                </p>
                <p className="mt-1 text-sm">
                  {isDepthComplete(depth)
                    ? formatDepth(depth)
                    : "Set D1, D2 and the feral-condition status to get a depth label."}
                </p>
              </div>
            ) : null}
          </>
        ) : (
          <>
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Progress
            </p>
            <p className="mt-1 font-serif text-xl font-semibold">
              {answered} of {DIMENSION_IDS.length} scored
            </p>
            <Progress
              value={(answered / DIMENSION_IDS.length) * 100}
              className="mt-3"
              aria-label={`${answered} of ${DIMENSION_IDS.length} dimensions scored`}
            />
            <p className="mt-3 text-sm text-muted-foreground">
              Score the remaining {unanswered} {unanswered === 1 ? "dimension" : "dimensions"} to
              see the tier. The totals below are provisional until then.
            </p>
          </>
        )}
      </div>

      {/* Sub-scores */}
      <div className="space-y-4 rounded-xl border bg-card p-4 sm:p-5">
        <Gauge
          label="Horizontal: Allegorical Life"
          pillar="life"
          value={horizontal}
          provisional={!complete}
        />
        <Gauge
          label="Vertical: Allegorical Theology"
          pillar="theology"
          value={vertical}
          provisional={!complete}
        />
        <p className="text-xs text-muted-foreground">
          Tiers come from the pair of scores, not their sum. Thresholds: up to 5 is low, up to 10 is
          moderate, 11 or more is high.
        </p>
      </div>

      {/* Floor rules */}
      {result ? (
        <div className="rounded-xl border bg-card p-4 sm:p-5">
          <h3 className="font-serif text-base font-semibold">Floor rules</h3>
          {result.floorRules.some((r) => r.triggered) ? (
            <ul className="mt-2 space-y-2 text-sm">
              {result.floorRules
                .filter((r) => r.triggered)
                .map((r) => {
                  const dim = getDimension(r.dimension);
                  return (
                    <li key={r.id} className="flex items-start gap-2">
                      <ShieldAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
                      <span>
                        <strong>
                          {dim.id} {dim.name} = 3.
                        </strong>{" "}
                        At least {getTier(r.minimumTier).label}.{" "}
                        <span className="text-muted-foreground">
                          {r.changedTier
                            ? "This raised the tier."
                            : "The tier was already at or above this floor."}
                        </span>
                      </span>
                    </li>
                  );
                })}
            </ul>
          ) : (
            <p className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
              <CheckCircle2Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
              No critical score on corrigibility, observability or replication, so no floor rule
              applies.
            </p>
          )}
        </div>
      ) : null}

      {/* Matrix */}
      <div className="rounded-xl border bg-card p-4 sm:p-5">
        <h3 className="font-serif text-base font-semibold">Where this sits</h3>
        <p className="mb-2 text-sm text-muted-foreground">
          Each cell is one pair of totals. A dashed arrow means a floor rule moved the system into
          a higher zone.
        </p>
        <MatrixPlot
          points={[
            {
              id: "current",
              label: "This system",
              horizontal,
              vertical,
              tier: result?.tier ?? "1",
              tierByTotals: result?.tierByTotals ?? "1",
            },
          ]}
          className={cn(!complete && "opacity-70")}
        />
      </div>

      {/* Actions */}
      <div className="grid grid-cols-2 gap-2 print:hidden">
        <Button variant="outline" onClick={onCopyLink}>
          <CopyIcon /> Copy link
        </Button>
        <Button variant="outline" onClick={onReset}>
          <RotateCcwIcon /> Reset
        </Button>
        {[
          { label: "Markdown", icon: <FileTextIcon />, onClick: onDownloadMarkdown },
          { label: "JSON", icon: <FileJsonIcon />, onClick: onDownloadJson },
        ].map((a) => (
          <Tooltip key={a.label}>
            <TooltipTrigger asChild>
              {/* span keeps the tooltip reachable while the button is disabled */}
              <span tabIndex={exportDisabledReason ? 0 : -1} className="block">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={a.onClick}
                  disabled={!complete}
                >
                  {a.icon} {a.label}
                </Button>
              </span>
            </TooltipTrigger>
            {exportDisabledReason ? <TooltipContent>{exportDisabledReason}</TooltipContent> : null}
          </Tooltip>
        ))}
        <Tooltip>
          <TooltipTrigger asChild>
            <span tabIndex={exportDisabledReason ? 0 : -1} className="col-span-2 block">
              <Button className="w-full" onClick={onPrint} disabled={!complete}>
                <PrinterIcon /> Print or save as PDF
              </Button>
            </span>
          </TooltipTrigger>
          {exportDisabledReason ? <TooltipContent>{exportDisabledReason}</TooltipContent> : null}
        </Tooltip>
        <p className="col-span-2 flex items-start gap-1.5 text-xs text-muted-foreground">
          <DownloadIcon aria-hidden className="mt-0.5 size-3.5 shrink-0" />
          Exports are generated in your browser. Nothing you score is sent to a server.
        </p>
      </div>
    </div>
  );
}
