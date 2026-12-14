import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { IncidentDetail } from "@/components/incidents/incident-detail";
import { JsonLd } from "@/components/json-ld";
import {
  SETTING_LABEL,
  formatDate,
  getIncident,
  getIncidents,
  incidentPath,
} from "@/lib/incidents/incidents";
import { incidentJsonLd, incidentMetadata } from "@/lib/incidents/seo";
import { SITE } from "@/lib/site";

export function generateStaticParams() {
  return getIncidents().map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/incidents/[id]">): Promise<Metadata> {
  const incident = getIncident((await params).id);
  return incident ? incidentMetadata(incident) : {};
}

export default async function IncidentPage({ params }: PageProps<"/incidents/[id]">) {
  const { id } = await params;
  const incidents = getIncidents();
  const index = incidents.findIndex((i) => i.id === id);
  if (index < 0) notFound();
  const incident = incidents[index];
  // The list is newest first.
  const newer = incidents[index - 1];
  const older = incidents[index + 1];

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <JsonLd data={incidentJsonLd(incident)} />
      <nav aria-label="Breadcrumb" className="mb-6 text-sm">
        <Link href="/rubric/compare#archive" className="text-theology-text underline underline-offset-4">
          Incident archive
        </Link>
      </nav>
      <article>
        <header className="mb-8 space-y-3">
          <p className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
            <time dateTime={incident.date}>{formatDate(incident.date)}</time> ·{" "}
            {SETTING_LABEL[incident.setting]}
          </p>
          <h1 className="font-serif text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
            {incident.title}
          </h1>
          <p className="text-sm text-muted-foreground">
            Added to the archive by {SITE.author} on{" "}
            <time dateTime={incident.published}>{formatDate(incident.published)}</time>
            {incident.updated ? (
              <>
                {" "}
                · Updated <time dateTime={incident.updated}>{formatDate(incident.updated)}</time>
              </>
            ) : null}
          </p>
        </header>
        <IncidentDetail incident={incident} />
      </article>

      <nav aria-label="More incidents" className="mt-12 grid gap-4 border-t pt-6 text-sm sm:grid-cols-2">
        {older ? (
          <p>
            <span className="block text-muted-foreground">Earlier incident</span>
            <Link href={incidentPath(older.id)} className="underline underline-offset-4">
              {older.title}
            </Link>
          </p>
        ) : (
          <span />
        )}
        {newer ? (
          <p className="sm:text-right">
            <span className="block text-muted-foreground">Later incident</span>
            <Link href={incidentPath(newer.id)} className="underline underline-offset-4">
              {newer.title}
            </Link>
          </p>
        ) : null}
      </nav>
    </main>
  );
}
