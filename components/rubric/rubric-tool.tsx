"use client";

import { InfoIcon, PanelBottomOpenIcon } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { downloadText, fileStem } from "@/lib/download";
import { buildSnapshotJson, buildSnapshotMarkdown } from "@/lib/rubric/export";
import { EMPTY_DEPTH, formatDepth, isDepthComplete, isDepthEmpty } from "@/lib/rubric/depth";
import { PRESETS, type Preset } from "@/lib/rubric/presets";
import {
  CURRENT_VERSION,
  DEPTH,
  HORIZONTAL_DIMENSIONS,
  RUBRIC,
  VERTICAL_DIMENSIONS,
  getTier,
  isSupportedVersion,
} from "@/lib/rubric/rubric";
import {
  answeredCount,
  emptyScores,
  isComplete,
  scoreSystem,
  setScore,
  totals,
} from "@/lib/rubric/score";
import type { DepthState, DimensionId, Level, RubricVersion, ScoringMode, Scores } from "@/lib/rubric/types";
import { DIMENSION_IDS } from "@/lib/rubric/types";
import { LABEL_MAX, buildQuery, parseState, sanitizeLabel } from "@/lib/rubric/url-state";
import { cn } from "@/lib/utils";

import { DepthSection } from "./depth-section";
import { DimensionCard } from "./dimension-card";
import { PrintSnapshot } from "./print-snapshot";
import { RubricIntro } from "./rubric-intro";
import { SummaryPanel } from "./summary-panel";
import { TierBadge } from "./tier-badge";
import { VersionNotice } from "./version-notice";

function PillarSection({
  axis,
  scores,
  onChange,
}: {
  axis: "horizontal" | "vertical";
  scores: Scores;
  onChange: (id: DimensionId, value: Level | null) => void;
}) {
  const meta = RUBRIC.axes[axis];
  const dims = axis === "horizontal" ? HORIZONTAL_DIMENSIONS : VERTICAL_DIMENSIONS;
  const pillar = axis === "horizontal" ? "life" : "theology";
  const subtotal = dims.reduce((n, d) => n + (scores[d.id] ?? 0), 0);
  const answered = dims.filter((d) => scores[d.id] !== null).length;

  return (
    <section aria-labelledby={`${axis}-heading`} className="space-y-4">
      <header
        className={cn(
          "rounded-xl border-l-4 bg-card px-4 py-3 sm:px-5",
          pillar === "life" ? "border-l-life bg-life-tint" : "border-l-theology bg-theology-tint",
        )}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2
            id={`${axis}-heading`}
            className={cn(
              "font-serif text-2xl font-semibold",
              pillar === "life" ? "text-life-text" : "text-theology-text",
            )}
          >
            {meta.name}
          </h2>
          <p className="font-mono text-sm tabular-nums">
            {answered}/5 scored · subtotal <strong>{subtotal}</strong> / 15
          </p>
        </div>
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{meta.subtitle}.</span> {meta.plain}
        </p>
      </header>
      <div className="space-y-4">
        {dims.map((d) => (
          <DimensionCard
            key={d.id}
            dimension={d}
            value={scores[d.id]}
            onChange={(v) => onChange(d.id, v)}
          />
        ))}
      </div>
    </section>
  );
}

export function RubricTool() {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  // The URL is read once, on first render; after that, state drives the URL.
  const [initial] = useState(() => parseState(searchParams));
  const [scores, setScores] = useState<Scores>(initial.scores);
  const [label, setLabel] = useState(initial.label);
  const [version, setVersion] = useState<RubricVersion>(initial.rubricVersion);
  const [depth, setDepth] = useState<DepthState>(initial.depth);
  const [mode, setMode] = useState<ScoringMode | null>(initial.mode);
  // Remounts the depth section so that it opens or closes with what was loaded.
  const [depthKey, setDepthKey] = useState(0);
  const hasDepth = version !== "1.2";
  const [sheetOpen, setSheetOpen] = useState(false);
  const [printMeta, setPrintMeta] = useState({ link: "", generatedAt: "" });

  const answered = answeredCount(scores);
  const complete = isComplete(scores);
  const result = complete ? scoreSystem(scores) : null;
  const partial = totals(scores);

  // Keep the address bar in sync so the page URL is always a shareable link.
  useEffect(() => {
    const hasState =
      answered > 0 ||
      label.length > 0 ||
      !isDepthEmpty(depth) ||
      mode !== null ||
      version !== CURRENT_VERSION;
    const next = hasState
      ? `${pathname}?${buildQuery({ scores, label, version, depth, mode })}`
      : pathname;
    const current = `${window.location.pathname}${window.location.search}`;
    if (next !== current) window.history.replaceState(window.history.state, "", next);
  }, [scores, label, version, depth, mode, answered, pathname]);

  const shareUrl = useCallback(
    () =>
      `${window.location.origin}${pathname}?${buildQuery({ scores, label, version, depth, mode })}`,
    [pathname, scores, label, version, depth, mode],
  );

  const onChange = useCallback((id: DimensionId, value: Level | null) => {
    setScores((s) => setScore(s, id, value));
  }, []);

  const loadPreset = useCallback((preset: Preset) => {
    setScores(preset.scores);
    setLabel(preset.short);
    setVersion(CURRENT_VERSION);
    setDepth(preset.depth);
    setMode(preset.mode);
    setDepthKey((k) => k + 1);
    toast(`Loaded: ${preset.short}`, {
      description: "These are the paper's illustrative scores. Change any of them.",
    });
  }, []);

  const reset = useCallback(() => {
    setScores(emptyScores());
    setLabel("");
    setVersion(CURRENT_VERSION);
    setDepth(EMPTY_DEPTH);
    setMode(null);
    setDepthKey((k) => k + 1);
  }, []);

  const copyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareUrl());
      toast.success("Link copied", {
        description: "Anyone who opens it sees these exact scores. Nothing is stored on a server.",
      });
    } catch {
      toast.error("Couldn't copy automatically", {
        description: "The address bar already holds the shareable link; copy it from there.",
      });
    }
  }, [shareUrl]);

  const snapshotInput = useCallback(() => {
    if (!isComplete(scores)) return null;
    return { scores, label: sanitizeLabel(label), link: shareUrl(), version, depth, mode };
  }, [scores, label, shareUrl, version, depth, mode]);

  const downloadMarkdown = useCallback(() => {
    const input = snapshotInput();
    if (!input) return;
    downloadText(
      `audit-snapshot-${fileStem(label, "system")}.md`,
      buildSnapshotMarkdown(input),
      "text/markdown",
    );
  }, [snapshotInput, label]);

  const downloadJson = useCallback(() => {
    const input = snapshotInput();
    if (!input) return;
    downloadText(
      `audit-snapshot-${fileStem(label, "system")}.json`,
      JSON.stringify(buildSnapshotJson(input), null, 2) + "\n",
      "application/json",
    );
  }, [snapshotInput, label]);

  const print = useCallback(() => window.print(), []);

  // Fill in the printed snapshot's link and timestamp right before printing,
  // whether the print came from our button or from the browser's own Ctrl+P.
  useEffect(() => {
    const onBeforePrint = () =>
      flushSync(() =>
        setPrintMeta({
          link: shareUrl(),
          generatedAt: `${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC`,
        }),
      );
    window.addEventListener("beforeprint", onBeforePrint);
    return () => window.removeEventListener("beforeprint", onBeforePrint);
  }, [shareUrl]);

  const summaryProps = {
    scores,
    version,
    depth,
    onCopyLink: copyLink,
    onDownloadMarkdown: downloadMarkdown,
    onDownloadJson: downloadJson,
    onPrint: print,
    onReset: reset,
  };

  return (
    <>
      <div className="print:hidden">
        {hasDepth ? null : (
          <VersionNotice version={version} onSwitch={() => setVersion(CURRENT_VERSION)} />
        )}
        {initial.version !== null && !isSupportedVersion(initial.version) ? (
          <p
            role="status"
            className="mb-6 flex items-start gap-2 rounded-lg border bg-muted px-4 py-3 text-sm"
          >
            <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
            This link was made with rubric version {initial.version}. It is shown against the
            current version, v{RUBRIC.version}, so the wording and tiers may differ from the
            original.
          </p>
        ) : null}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-start xl:gap-10">
          <div className="space-y-10 pb-28 lg:pb-0">
            <RubricIntro version={version} />
            {/* Label and examples */}
            <div className="space-y-4 rounded-xl border bg-card p-4 sm:p-5">
              <div className="grid gap-1.5">
                <Label htmlFor="system-label">Name this system (optional)</Label>
                <Input
                  id="system-label"
                  value={label}
                  maxLength={LABEL_MAX}
                  placeholder="e.g. Customer-support agent, staging"
                  onChange={(e) => setLabel(e.target.value.slice(0, LABEL_MAX))}
                />
                <p className="text-xs text-muted-foreground">
                  The name goes into the shareable link and exports. Avoid anything confidential.
                </p>
              </div>
              {hasDepth ? (
                <div className="grid gap-1.5">
                  <Label htmlFor="scoring-mode">Scoring mode (optional)</Label>
                  <select
                    id="scoring-mode"
                    value={mode ?? ""}
                    onChange={(e) => setMode((e.target.value || null) as ScoringMode | null)}
                    className="h-9 w-full rounded-md border border-input bg-card px-2 text-sm sm:w-64"
                  >
                    <option value="">Not recorded</option>
                    {DEPTH.modes.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-muted-foreground">
                    {DEPTH.modes.find((m) => m.id === mode)?.definition ??
                      "The kind of evidence the scores rest on."}
                  </p>
                </div>
              ) : null}
              <div>
                <p className="mb-2 text-sm font-medium">Or start from a worked example</p>
                <div className="flex flex-wrap gap-2">
                  {PRESETS.map((p) => (
                    <Button
                      key={p.id}
                      variant="outline"
                      size="sm"
                      onClick={() => loadPreset(p)}
                      title={p.name}
                    >
                      {p.short}
                    </Button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  From Table A4 of the paper: the scores are the author&apos;s judgments from public
                  accounts or hypothetical descriptions.
                </p>
              </div>
            </div>

            <PillarSection axis="horizontal" scores={scores} onChange={onChange} />
            <PillarSection axis="vertical" scores={scores} onChange={onChange} />
            {hasDepth ? <DepthSection key={depthKey} depth={depth} onChange={setDepth} /> : null}
          </div>

          {/* Desktop summary rail */}
          <aside
            aria-label="Result summary"
            className="hidden lg:sticky lg:top-20 lg:block lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto lg:pr-1"
          >
            <SummaryPanel {...summaryProps} />
          </aside>
        </div>

        {/* Mobile summary bar */}
        <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 p-3 backdrop-blur lg:hidden">
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <div className="mx-auto flex max-w-xl items-center gap-3">
              <div className="min-w-0 flex-1" aria-live="polite">
                {result ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <TierBadge tier={result.tier} />
                    <span className="truncate text-sm font-medium">
                      {getTier(result.tier, version).name}
                    </span>
                    {hasDepth && isDepthComplete(depth) ? (
                      <span className="text-xs text-muted-foreground">{formatDepth(depth)}</span>
                    ) : null}
                  </div>
                ) : (
                  <p className="text-sm font-medium">
                    {answered} of {DIMENSION_IDS.length} scored
                  </p>
                )}
                <p className="font-mono text-xs text-muted-foreground tabular-nums">
                  Horizontal {result?.horizontal ?? partial.horizontal} · Vertical{" "}
                  {result?.vertical ?? partial.vertical}
                </p>
              </div>
              <SheetTrigger asChild>
                <Button size="sm">
                  <PanelBottomOpenIcon /> Details
                </Button>
              </SheetTrigger>
            </div>
            <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto">
              <SheetHeader>
                <SheetTitle className="font-serif">Result</SheetTitle>
                <SheetDescription className="sr-only">
                  Tier, sub-scores, floor rules and export options for the current scores.
                </SheetDescription>
              </SheetHeader>
              <div className="px-4 pb-6">
                <SummaryPanel {...summaryProps} />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {complete ? (
        <PrintSnapshot
          scores={scores}
          label={sanitizeLabel(label)}
          link={printMeta.link}
          version={version}
          depth={depth}
          mode={mode}
          generatedAt={printMeta.generatedAt}
        />
      ) : null}
    </>
  );
}
