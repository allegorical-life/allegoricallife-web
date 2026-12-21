"use client";

import { useState } from "react";

import { isDepthEmpty } from "@/lib/rubric/depth";
import { DEPTH } from "@/lib/rubric/rubric";
import type { DepthState, FeralStatus } from "@/lib/rubric/types";

import { DimensionCard } from "./dimension-card";

/** The optional depth axis, closed until asked for. It never changes the tier. */
export function DepthSection({
  depth,
  onChange,
}: {
  depth: DepthState;
  onChange: (depth: DepthState) => void;
}) {
  const [open, setOpen] = useState(() => !isDepthEmpty(depth));
  const status = DEPTH.statuses.find((s) => s.id === depth.status);

  return (
    <details
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
      className="rounded-xl border border-dashed bg-card px-4 py-3 sm:px-5"
    >
      <summary className="cursor-pointer">
        <h2 className="inline font-serif text-2xl font-semibold">{DEPTH.name}</h2>
        <span className="ml-2 text-sm text-muted-foreground">{DEPTH.subtitle}</span>
      </summary>
      <div className="mt-3 space-y-4">
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{DEPTH.plain}</span> {DEPTH.note}
        </p>
        <p className="text-sm text-muted-foreground">{DEPTH.watchingNote}</p>
        <DimensionCard
          dimension={DEPTH.dimensions[0]}
          value={depth.d1}
          onChange={(d1) => onChange({ ...depth, d1 })}
        />
        <DimensionCard
          dimension={DEPTH.dimensions[1]}
          value={depth.d2}
          onChange={(d2) => onChange({ ...depth, d2 })}
        />
        <div className="grid gap-1.5">
          <label htmlFor="feral-status" className="text-sm font-medium">
            Feral-condition status
          </label>
          <select
            id="feral-status"
            value={depth.status ?? ""}
            onChange={(e) =>
              onChange({ ...depth, status: (e.target.value || null) as FeralStatus | null })
            }
            className="h-9 w-full rounded-md border border-input bg-card px-2 text-sm sm:w-64"
          >
            <option value="">Not recorded</option>
            {DEPTH.statuses.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">
            {status
              ? status.definition
              : "Whether the system has been tested under the conditions a copy would meet."}
          </p>
        </div>
      </div>
    </details>
  );
}
