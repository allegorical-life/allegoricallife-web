import { RUBRIC } from "@/lib/rubric/rubric";
import type { TierId } from "@/lib/rubric/types";
import { cn } from "@/lib/utils";

import { TierBadge } from "./tier-badge";
import { TIER_STYLES } from "./tier-styles";

export function TierCard({ id }: { id: TierId }) {
  const tier = RUBRIC.tiers.find((t) => t.id === id)!;
  return (
    <article
      className={cn(
        "rounded-xl border bg-card p-4",
        id === "4" ? "border-dual-axis" : cn("border-l-4", TIER_STYLES[id].border),
      )}
    >
      <TierBadge tier={id} />
      <h4 className={cn("mt-2 font-serif text-lg font-semibold", TIER_STYLES[id].text)}>{tier.name}</h4>
      <p className="text-sm text-muted-foreground">{tier.plain}</p>
      <p className="mt-2 text-xs text-muted-foreground">{tier.totals}</p>
    </article>
  );
}
