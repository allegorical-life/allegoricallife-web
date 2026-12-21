"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { TierBadge } from "@/components/rubric/tier-badge";
import { Button } from "@/components/ui/button";
import {
  FEED_PATH,
  SETTINGS,
  SETTING_LABEL,
  formatDate,
  incidentPath,
  type Incident,
} from "@/lib/incidents/incidents";
import { getTier, TIER_ORDER } from "@allegoricallife/rubric";
import { SITE } from "@/lib/site";

const PAGE_SIZE = 5;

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

  // Entries used to be linked as #incident-id; send those links to the entry's page.
  const router = useRouter();
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (incidents.some((i) => i.id === id)) router.replace(incidentPath(id));
  }, [incidents, router]);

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
          selection, not a complete record. Archive current through {formatDate(lastReviewed)}. New
          entries are also in the{" "}
          <a href={FEED_PATH} className="text-theology-text underline underline-offset-4">
            RSS feed
          </a>
          .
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
        {/* Every entry is in the HTML, so crawlers can follow all of the links. */}
        {incidents.map((incident) => (
          <li key={incident.id} hidden={!visible.includes(incident)}>
            <Card incident={incident} />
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

function Card({ incident }: { incident: Incident }) {
  const { result } = incident;
  const news = incident.sources.find((s) => s.kind === "news");
  return (
    <article className="relative space-y-2 rounded-xl border bg-card p-4 hover:bg-accent/40">
      <p className="text-xs text-muted-foreground">
        <time dateTime={incident.date}>{formatDate(incident.date)}</time> ·{" "}
        {SETTING_LABEL[incident.setting]} · {news?.outlet}
      </p>
      <h3 className="font-serif text-lg leading-snug font-semibold">
        {/* The link's overlay makes the whole card clickable. */}
        <Link
          href={incidentPath(incident.id)}
          className="underline-offset-4 after:absolute after:inset-0 hover:underline"
        >
          {incident.title}
        </Link>
      </h3>
      <p className="max-w-3xl text-sm leading-6">{incident.summary}</p>
      <p className="flex flex-wrap items-center gap-2">
        <TierBadge tier={result.tier} size="sm" />
        <span className="text-sm font-medium">
          {getTier(result.tier, incident.rubricVersion).name}
        </span>
        <span className="text-xs text-muted-foreground">Rubric v{incident.rubricVersion}</span>
      </p>
    </article>
  );
}
