import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { DEPTH, RUBRIC, getRubric } from "@/lib/rubric/rubric";
import type { RubricVersion } from "@/lib/rubric/types";

import { TierBadge } from "./tier-badge";

/** Explainer: how the ten scores become a tier. */
export function HowScoringWorks({ version }: { version: RubricVersion }) {
  return (
    <Accordion type="single" collapsible className="rounded-xl border bg-card px-4">
      <AccordionItem value="scale">
        <AccordionTrigger className="font-serif text-base">
          Step 1: score ten dimensions from 0 to 3
        </AccordionTrigger>
        <AccordionContent className="space-y-3 text-sm">
          <p>
            Five dimensions are <strong className="text-life-text">horizontal</strong> (how the
            system could persist, spread or pick up new capabilities) and five are{" "}
            <strong className="text-theology-text">vertical</strong> (how it relates to its makers&apos;
            intent). For each, pick the level that best matches the system. The wording on each
            option is quoted from the paper.
          </p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {RUBRIC.levels.map((l) => (
              <li key={l.key} className="rounded-md border p-2.5">
                <span className="font-semibold">
                  {l.value}, {l.label}.
                </span>{" "}
                <span className="text-muted-foreground">{l.definition}</span>
              </li>
            ))}
          </ul>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="tier">
        <AccordionTrigger className="font-serif text-base">
          Step 2: the two totals set the tier
        </AccordionTrigger>
        <AccordionContent className="space-y-3 text-sm">
          <p>
            Each axis adds up to a total from 0 to 15. The <em>pair</em> of totals, not their sum,
            picks one of five tiers, because a single risk score would hide the difference between
            a system that could spread and one that could evade oversight.
          </p>
          <ul className="space-y-2">
            {getRubric(version).tiers.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <TierBadge tier={t.id} size="sm" className="w-16 justify-center" />
                <span className="font-medium">{t.name}</span>
                <span className="text-muted-foreground">{t.totals}</span>
              </li>
            ))}
          </ul>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="floor">
        <AccordionTrigger className="font-serif text-base">
          Step 3: a single critical score can raise the tier
        </AccordionTrigger>
        <AccordionContent className="space-y-3 text-sm">
          <p>
            Totals can hide one alarming finding behind several comfortable scores. So three
            dimensions have a <strong>floor</strong>:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            {RUBRIC.floorRules.map((r) => (
              <li key={r.id}>{r.text}</li>
            ))}
          </ul>
          <p className="text-muted-foreground">{RUBRIC.floorRuleNote}</p>
        </AccordionContent>
      </AccordionItem>

      {version === "1.2" ? null : (
        <AccordionItem value="depth">
          <AccordionTrigger className="font-serif text-base">
            Optional: the depth axis (experimental)
          </AccordionTrigger>
          <AccordionContent className="space-y-3 text-sm">
            <p>
              {DEPTH.plain} Two further scores, {DEPTH.dimensions[0].name.toLowerCase()} (D1) and{" "}
              {DEPTH.dimensions[1].name.toLowerCase()} (D2), add up to a feral score from 0 to 6. With
              the feral-condition status, that gives one label.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              {Object.values(DEPTH.labels).map((l) => (
                <li key={l.label}>
                  <strong>{l.label}.</strong> {l.definition}
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground">{DEPTH.note}</p>
          </AccordionContent>
        </AccordionItem>
      )}

      <AccordionItem value="limits" className="border-b-0">
        <AccordionTrigger className="font-serif text-base">What this is not</AccordionTrigger>
        <AccordionContent className="space-y-2 text-sm">
          <p>{RUBRIC.disclaimer}</p>
          <p className="text-muted-foreground">
            The paper is explicit that the rubric is offered for discussion. Weights, thresholds
            and agreement between different raters have not been tested, and the four worked
            examples are the author&apos;s own judgments. Use it to structure a conversation, not
            to certify a system.
          </p>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
