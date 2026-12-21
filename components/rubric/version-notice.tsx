import { InfoIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CURRENT_VERSION } from "@/lib/rubric/rubric";
import type { RubricVersion } from "@/lib/rubric/types";

/** Shown while an older link is being viewed under its own version. */
export function VersionNotice({
  version,
  onSwitch,
}: {
  version: RubricVersion;
  onSwitch: () => void;
}) {
  return (
    <div
      role="status"
      className="mb-6 flex flex-wrap items-center gap-3 rounded-lg border bg-muted px-4 py-3 text-sm"
    >
      <InfoIcon aria-hidden className="size-4 shrink-0" />
      <p className="min-w-0 flex-1 basis-60">
        <strong>Scored under rubric v{version}.</strong> Its links and exports stay v{version}.
        Version {CURRENT_VERSION} has the same ten dimensions, thresholds and floor rules, renames
        Tier 1 and adds an optional depth axis.
      </p>
      <Button variant="outline" size="sm" onClick={onSwitch}>
        Switch to v{CURRENT_VERSION}
      </Button>
    </div>
  );
}
