import Link from "next/link";

import { TierBadge } from "@/components/rubric/tier-badge";
import { formatDate, rubricHref, type Incident } from "@/lib/incidents/incidents";
import { formatDepth } from "@/lib/rubric/depth";
import { DIMENSIONS, getTier } from "@/lib/rubric/rubric";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

/** The body of one incident's page: assessment, scores and sources. */
export function IncidentDetail({ incident }: { incident: Incident }) {
  const { result } = incident;
  return (
    <div className="space-y-8">
      <p className="text-lg leading-8">{incident.summary}</p>

      <section aria-labelledby="assessment" className="space-y-3">
        <h2 id="assessment" className="font-serif text-2xl font-semibold">
          Assessment
        </h2>
        <p className="flex flex-wrap items-center gap-2">
          <TierBadge tier={result.tier} />
          <span className="font-medium">
            {getTier(result.tier, incident.rubricVersion).name}
          </span>
        </p>
        <p className="text-sm text-muted-foreground">
          <span className="font-mono tabular-nums">
            H {result.horizontal} · V {result.vertical}
          </span>{" "}
          · {incident.confidence ? `${incident.confidence} confidence` : "Scored in the paper"} · Scored
          under rubric v{incident.rubricVersion}
        </p>
        {result.raisedByFloor ? (
          <p className="text-sm text-muted-foreground">
            Totals give {getTier(result.tierByTotals).label}; a floor rule raises it.
          </p>
        ) : null}
        {incident.depth ? (
          <p className="text-sm text-muted-foreground">
            Depth (experimental; does not change the tier): {formatDepth(incident.depth)}. D1:{" "}
            {incident.depth.reasons[0]}. D2: {incident.depth.reasons[1]}.
          </p>
        ) : null}
        <p className="rounded-lg border bg-muted px-4 py-3 text-sm">
          {incident.confidence
            ? "These scores are this site's AI-drafted, editor-reviewed judgments from the linked reports. They are not part of the paper."
            : "These scores come from the paper."}{" "}
          {SITE.rubricDisclaimer}
        </p>
      </section>

      <section aria-labelledby="scores" className="space-y-3">
        <h2 id="scores" className="font-serif text-2xl font-semibold">
          Scores by dimension
        </h2>
        <dl className="space-y-3">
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
        <p className="flex flex-wrap gap-4 text-sm">
          <Link href={rubricHref(incident)} className="text-theology-text underline underline-offset-4">
            Open in rubric
          </Link>
          <a href={`${SITE.repo}/issues/new`} className="underline underline-offset-4">
            Report a correction
          </a>
        </p>
      </section>

      <section aria-labelledby="sources" className="space-y-3">
        <h2 id="sources" className="font-serif text-2xl font-semibold">
          Sources
        </h2>
        <ul className="space-y-2 text-sm">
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
      </section>
    </div>
  );
}
