"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

import { TierBadge } from "@/components/rubric/tier-badge";
import { Button } from "@/components/ui/button";
import { SETTINGS, rubricHref, type Incident } from "@/lib/incidents/incidents";
import { DIMENSIONS, TIER_ORDER, getTier } from "@/lib/rubric/rubric";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 5;

const SETTING_LABEL = { deployed: "Deployed", evaluation: "Evaluation", research: "Research" };

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

export function IncidentArchive({
  incidents,
  lastReviewed,
}: {
  incidents: Incident[];
  lastReviewed: string;
}) {
  const [year, setYear] = useState("");
  const [tier, setTier] = useState("");
  const [setting, setSetting] = useState("");
  const [page, setPage] = useState(0);

  // A link to #incident-id turns to that entry's page and opens it.
  useEffect(() => {
    const openTarget = () => {
      const id = window.location.hash.slice(1);
      const index = incidents.findIndex((i) => i.id === id);
      if (index < 0) return;
      // Render the right page first, so the entry exists to be opened.
      flushSync(() => {
        setYear("");
        setTier("");
        setSetting("");
        setPage(Math.floor(index / PAGE_SIZE));
      });
      const target = document.getElementById(id);
      if (target instanceof HTMLDetailsElement) {
        target.open = true;
        target.scrollIntoView();
      }
    };
    const frame = requestAnimationFrame(openTarget);
    window.addEventListener("hashchange", openTarget);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", openTarget);
    };
  }, [incidents]);

  const years = [...new Set(incidents.map((i) => i.date.slice(0, 4)))];
  const shown = incidents.filter(
    (i) =>
      (!year || i.date.startsWith(year)) &&
      (!tier || i.result.tier === tier) &&
      (!setting || i.setting === setting),
  );
  const pageCount = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const first = page * PAGE_SIZE;
  const visible = shown.slice(first, first + PAGE_SIZE);

  const filterBy = (set: (value: string) => void) => (value: string) => {
    set(value);
    setPage(0);
  };

  const turnTo = (next: number) => {
    setPage(next);
    document.getElementById("archive")?.scrollIntoView();
  };

  return (
    <section id="archive" aria-labelledby="archive-heading" className="mt-16 scroll-mt-20 space-y-6">
      <header className="max-w-3xl space-y-3">
        <h2 id="archive-heading" className="font-serif text-3xl font-semibold tracking-tight">
          Incident archive
        </h2>
        <p className="text-muted-foreground">
          Agentic AI incidents reported since January 2024, each placed on the rubric. This is a
          selection, not a complete record. Archive current through {formatDate(lastReviewed)}.
        </p>
        <p className="rounded-lg border bg-muted px-4 py-3 text-sm">
          Unless an entry says it was scored in the paper, its scores are this site&apos;s
          AI-drafted, editor-reviewed judgments from the linked reports. They are not part of the
          paper. {SITE.rubricDisclaimer}
        </p>
      </header>

      <div className="flex flex-wrap items-end gap-3">
        <Filter label="Year" value={year} onChange={filterBy(setYear)}>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </Filter>
        <Filter label="Tier" value={tier} onChange={filterBy(setTier)}>
          {TIER_ORDER.map((t) => (
            <option key={t} value={t}>
              {getTier(t).label}
            </option>
          ))}
        </Filter>
        <Filter label="Setting" value={setting} onChange={filterBy(setSetting)}>
          {SETTINGS.map((s) => (
            <option key={s} value={s}>
              {SETTING_LABEL[s]}
            </option>
          ))}
        </Filter>
        <p role="status" className="pb-1.5 text-sm text-muted-foreground">
          {shown.length === 0
            ? "No incidents match these filters"
            : `Showing ${first + 1}–${first + visible.length} of ${shown.length} incidents`}
        </p>
      </div>

      <ul className="space-y-3">
        {visible.map((incident) => (
          <li key={incident.id}>
            <Entry incident={incident} />
          </li>
        ))}
      </ul>

      {pageCount > 1 ? (
        <nav aria-label="Archive pages" className="flex items-center justify-center gap-4">
          <Button variant="outline" size="sm" onClick={() => turnTo(page - 1)} disabled={page === 0}>
            Previous
          </Button>
          <span className="text-sm tabular-nums">
            Page {page + 1} of {pageCount}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => turnTo(page + 1)}
            disabled={page === pageCount - 1}
          >
            Next
          </Button>
        </nav>
      ) : null}
    </section>
  );
}

function Filter({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 rounded-md border border-input bg-card px-2 font-normal"
      >
        <option value="">All</option>
        {children}
      </select>
    </label>
  );
}

function Entry({ incident }: { incident: Incident }) {
  const { result } = incident;
  const news = incident.sources.find((s) => s.kind === "news");
  return (
    <details id={incident.id} className="scroll-mt-20 rounded-xl border bg-card">
      <summary className="cursor-pointer space-y-2 p-4">
        <span className="ml-1 text-xs text-muted-foreground">
          {formatDate(incident.date)} · {SETTING_LABEL[incident.setting]} · {news?.outlet}
        </span>
        <h3 className="font-serif text-lg leading-snug font-semibold">{incident.title}</h3>
        <span className="flex flex-wrap items-center gap-2">
          <TierBadge tier={result.tier} size="sm" />
          <span className="font-mono text-xs tabular-nums">
            H {result.horizontal} · V {result.vertical}
          </span>
          <span className="text-xs text-muted-foreground">
            {incident.confidence ? `${incident.confidence} confidence` : "Scored in the paper"}
          </span>
        </span>
        <span className="block text-sm font-medium">{getTier(result.tier).name}</span>
      </summary>

      <div className="space-y-4 border-t p-4">
        <p className="max-w-3xl text-sm leading-6">{incident.summary}</p>
        {result.raisedByFloor ? (
          <p className="text-sm text-muted-foreground">
            Totals give {getTier(result.tierByTotals).label}; a floor rule raises it.
          </p>
        ) : null}

        <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {DIMENSIONS.map((d, i) => (
            <div key={d.id} className="flex gap-2 text-sm">
              <dt className="flex shrink-0 items-start">
                <span
                  className={cn(
                    "inline-flex h-5 min-w-12 items-center justify-center rounded px-1 font-mono text-[11px] font-semibold",
                    d.axis === "horizontal"
                      ? "bg-life-fill text-life-on-fill"
                      : "bg-theology-fill text-theology-on-fill",
                  )}
                >
                  {d.id}: {incident.scores[d.id]}
                </span>
              </dt>
              <dd className="leading-5">
                <span className="font-medium">{d.name}.</span>{" "}
                <span className="text-muted-foreground">{incident.reasons[i]}</span>
              </dd>
            </div>
          ))}
        </dl>

        <ul className="space-y-1 text-sm">
          {incident.sources.map((s) => (
            <li key={s.url} className="break-words">
              <span className="text-muted-foreground">
                {s.kind === "primary" ? "Primary source" : "News"} · {s.outlet} ·{" "}
                {formatDate(s.date)}:
              </span>{" "}
              <a href={s.url} className="text-theology-text underline underline-offset-4">
                {s.title}
              </a>
              {s.archiveUrl ? (
                <>
                  {" "}
                  (
                  <a href={s.archiveUrl} className="underline underline-offset-4">
                    archived copy
                  </a>
                  )
                </>
              ) : null}
            </li>
          ))}
        </ul>

        <p className="flex flex-wrap gap-4 text-sm">
          <Link href={rubricHref(incident)} className="text-theology-text underline underline-offset-4">
            Open in rubric
          </Link>
          <a href={`${SITE.repo}/issues/new`} className="underline underline-offset-4">
            Report a correction
          </a>
        </p>
      </div>
    </details>
  );
}
