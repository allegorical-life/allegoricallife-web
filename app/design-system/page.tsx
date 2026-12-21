import type { Metadata } from "next";

import { BridgeBar } from "@/components/brand/bridge-bar";
import { TierBadge, TierChip } from "@/components/rubric/tier-badge";
import { TierCard } from "@/components/rubric/tier-card";
import { ThemeToggle } from "@/components/theme-toggle";
import { TIER_ORDER } from "@allegoricallife/rubric";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Design system",
  description: "Brand colors, the Domestication to Feralization gradient and audit-tier styles.",
  robots: { index: false },
};

type Mode = "light" | "dark";

/** Hex values mirror app/globals.css; scripts/check-contrast.mjs verifies the pairings. */
const SWATCHES: Record<
  Mode,
  { name: string; token: string; hex: string; use: string; className: string }[]
> = {
  light: [
    { name: "Biofilm Viridian", token: "--life", hex: "#0D9473", use: "Graphics, borders, large type", className: "bg-life" },
    { name: "Viridian text", token: "--life-text", hex: "#0B7A5F", use: "Small text; fills with white labels", className: "bg-life-text" },
    { name: "Sovereign Indigo", token: "--theology", hex: "#5B21B6", use: "All uses; primary actions", className: "bg-theology" },
    { name: "Cobalt (bridge)", token: "--bridge-mid", hex: "#2563EB", use: "Gradient midpoint; focus ring", className: "bg-bridge-mid" },
  ],
  dark: [
    { name: "Biofilm Viridian", token: "--life", hex: "#10B981", use: "All uses; fills take dark labels", className: "bg-life" },
    { name: "Viridian text", token: "--life-text", hex: "#10B981", use: "Small text (7.4:1)", className: "bg-life-text" },
    { name: "Sovereign Indigo", token: "--theology", hex: "#7C3AED", use: "Fills, graphics (white label 5.7:1)", className: "bg-theology" },
    { name: "Indigo text", token: "--theology-text", hex: "#9864F1", use: "Small text (4.6:1 or better)", className: "bg-theology-text" },
  ],
};

const NEUTRALS: Record<Mode, { name: string; token: string; hex: string; className: string }[]> = {
  light: [
    { name: "Alabaster canvas", token: "--background", hex: "#FAFAFA", className: "bg-background" },
    { name: "Card", token: "--card", hex: "#FFFFFF", className: "bg-card" },
    { name: "Border", token: "--border", hex: "#E4E4E7", className: "bg-border" },
    { name: "Primary text", token: "--foreground", hex: "#18181B", className: "bg-foreground" },
    { name: "Muted text", token: "--muted-foreground", hex: "#52525B", className: "bg-muted-foreground" },
  ],
  dark: [
    { name: "Obsidian canvas", token: "--background", hex: "#09090B", className: "bg-background" },
    { name: "Card", token: "--card", hex: "#111114", className: "bg-card" },
    { name: "Border", token: "--border", hex: "#27272A", className: "bg-border" },
    { name: "Primary text", token: "--foreground", hex: "#F4F4F5", className: "bg-foreground" },
    { name: "Muted text", token: "--muted-foreground", hex: "#A1A1AA", className: "bg-muted-foreground" },
  ],
};

function Swatch({ name, token, hex, use, className }: { name: string; token: string; hex: string; use?: string; className: string }) {
  return (
    <li className="flex items-center gap-3">
      <span aria-hidden className={cn("size-12 shrink-0 rounded-lg border", className)} />
      <span className="min-w-0 text-sm">
        <span className="block font-medium">{name}</span>
        <span className="block font-mono text-xs text-muted-foreground">
          {token} · {hex}
        </span>
        {use ? <span className="block text-xs text-muted-foreground">{use}</span> : null}
      </span>
    </li>
  );
}

function Frame({ mode }: { mode: Mode }) {
  return (
    <section
      aria-label={`${mode} mode preview`}
      className={cn(
        "space-y-8 rounded-2xl border bg-background p-5 text-foreground sm:p-7",
        mode === "dark" ? "dark" : "light",
      )}
    >
      <h2 className="font-serif text-2xl font-semibold capitalize">{mode} mode</h2>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
          Pillars and bridge
        </h3>
        <ul className="grid gap-4 sm:grid-cols-2">
          {SWATCHES[mode].map((s) => (
            <Swatch key={s.token} {...s} />
          ))}
        </ul>
        <div className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2">
          <p className="rounded-lg bg-life-tint p-3 text-sm">
            <strong className="text-life-text">Allegorical Life.</strong> Natural history, biofilms,
            metabolism, digital skin, habitat.
          </p>
          <p className="rounded-lg bg-theology-tint p-3 text-sm">
            <strong className="text-theology-text">Allegorical Theology.</strong> The maker–made
            relationship, intent and distance.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
          Domestication ↔ Feralization
        </h3>
        <div className="rounded-xl border bg-card p-4">
          <BridgeBar />
        </div>
        <p className="border-domestication-feralization rounded-xl p-4 text-sm">
          A callout card with the 1px gradient border.{" "}
          <span className="text-domestication-feralization font-serif text-xl font-semibold">
            Gradient text is for large hero accents only.
          </span>
        </p>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
          Audit tiers
        </h3>
        <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-card p-4">
          {TIER_ORDER.map((id) => (
            <TierBadge key={id} tier={id} showName />
          ))}
          <span className="basis-full" />
          {TIER_ORDER.map((id) => (
            <TierChip key={id} tier={id} />
          ))}
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {TIER_ORDER.map((id) => (
            <TierCard key={id} id={id} />
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
          Neutral surfaces
        </h3>
        <ul className="grid gap-4 sm:grid-cols-2">
          {NEUTRALS[mode].map((n) => (
            <Swatch key={n.token} {...n} />
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function DesignSystemPage() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl space-y-3">
          <p className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
            Brand reference
          </p>
          <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
            Design system
          </h1>
          <p className="text-lg text-muted-foreground">
            Two pillar colors, a bridge between them, and five audit tiers. Both themes are shown
            side by side below; the toggle switches the whole page.
          </p>
          <p className="text-sm text-muted-foreground">
            Every text and graphic pairing here is checked against WCAG AA by{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
              pnpm check:contrast
            </code>
            . Where a brand hue is too light or dark to read as small text, a paired{" "}
            <code className="font-mono text-xs">-text</code> token is used instead.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm">
          Theme <ThemeToggle />
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-2">
        <Frame mode="light" />
        <Frame mode="dark" />
      </div>
    </main>
  );
}
