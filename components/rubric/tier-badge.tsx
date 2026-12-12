import { getTier } from "@/lib/rubric/rubric";
import type { TierId } from "@/lib/rubric/types";
import { cn } from "@/lib/utils";

import { TIER_STYLES } from "./tier-styles";

interface TierBadgeProps {
  tier: TierId;
  /** Include the tier's name after its label. */
  showName?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/** Solid tier badge: label plus (optionally) name, AA-safe in both themes. */
export function TierBadge({ tier, showName = false, size = "md", className }: TierBadgeProps) {
  const info = getTier(tier);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-x-2 rounded-md font-medium",
        showName ? "flex-wrap" : "whitespace-nowrap",
        TIER_STYLES[tier].fill,
        size === "sm" && "px-2 py-0.5 text-xs",
        size === "md" && "px-2.5 py-1 text-sm",
        size === "lg" && "px-3.5 py-1.5 text-base",
        className,
      )}
    >
      <span className="font-semibold">{info.label}</span>
      {showName ? <span className="font-normal">{info.name}</span> : null}
    </span>
  );
}

/** Small tinted chip: neutral text with a colored dot (keeps text AA on tints). */
export function TierChip({ tier, className }: { tier: TierId; className?: string }) {
  const info = getTier(tier);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border bg-card px-2.5 py-0.5 text-xs font-medium",
        TIER_STYLES[tier].border,
        className,
      )}
    >
      <span aria-hidden className={cn("size-2 rounded-full", TIER_STYLES[tier].dot)} />
      {info.label}
    </span>
  );
}
