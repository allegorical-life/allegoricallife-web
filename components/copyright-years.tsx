"use client";

import { useSyncExternalStore } from "react";

import { copyrightYears } from "@/lib/copyright";

const noop = () => () => {};

/**
 * The pages are prerendered, so a year computed on the server would be frozen at build time.
 * The server and the first client render show the start year only (always true); once the page
 * has hydrated, the visitor's current year turns it into a range such as "2026 – 2028".
 */
export function CopyrightYears({ startYear }: { startYear: number }) {
  const text = useSyncExternalStore(
    noop,
    () => copyrightYears(startYear, new Date().getFullYear()),
    () => String(startYear),
  );
  return <>{text}</>;
}
