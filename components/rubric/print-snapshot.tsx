import { getTier, RUBRIC } from "@/lib/rubric/rubric";
import { scoreSystem } from "@/lib/rubric/score";
import type { CompleteScores } from "@/lib/rubric/types";
import { SITE } from "@/lib/site";

interface PrintSnapshotProps {
  scores: CompleteScores;
  label: string;
  link: string;
  generatedAt: string;
}

/**
 * The printed Audit Snapshot. Hidden on screen and shown only when printing
 * (the interactive UI is hidden with `print:hidden`). Plain black-on-white
 * with explicit text for every score, so it survives grayscale printing.
 */
export function PrintSnapshot({ scores, label, link, generatedAt }: PrintSnapshotProps) {
  const result = scoreSystem(scores);
  const tier = getTier(result.tier);
  const triggered = result.floorRules.filter((r) => r.triggered);

  return (
    <article className="hidden text-black print:block">
      <header className="border-b-2 border-black pb-3">
        <p className="text-[9pt] tracking-widest uppercase">Audit Snapshot · {SITE.domain}</p>
        <h1 className="mt-1 font-serif text-[20pt] leading-tight font-semibold">
          {label || "Untitled system"}
        </h1>
        <p className="mt-1 text-[9pt]">
          Generated {generatedAt} · Rubric v{RUBRIC.version} (Allegorical Life &amp; Allegorical
          Theology, Appendix A)
        </p>
      </header>

      <p className="mt-3 border border-black p-2 text-[9pt] italic">{RUBRIC.disclaimer}</p>

      <section className="mt-4">
        <h2 className="font-serif text-[15pt] font-semibold">
          {tier.label}: {tier.name}
        </h2>
        <p className="text-[10pt]">{tier.plain}</p>
        <table className="mt-2 w-full border-collapse text-[10pt]">
          <tbody>
            <tr>
              <th className="border border-black p-1 text-left">Horizontal (Allegorical Life)</th>
              <td className="border border-black p-1">{result.horizontal} / 15</td>
            </tr>
            <tr>
              <th className="border border-black p-1 text-left">
                Vertical (Allegorical Theology)
              </th>
              <td className="border border-black p-1">{result.vertical} / 15</td>
            </tr>
            <tr>
              <th className="border border-black p-1 text-left">Tier by totals</th>
              <td className="border border-black p-1">
                {getTier(result.tierByTotals).label}: {getTier(result.tierByTotals).name}
              </td>
            </tr>
          </tbody>
        </table>
        <p className="mt-2 text-[10pt]">
          <strong>Floor rules: </strong>
          {triggered.length === 0
            ? "none triggered."
            : triggered
                .map(
                  (r) =>
                    `${r.dimension} = 3 (at least ${getTier(r.minimumTier).label}${r.changedTier ? ", raised the tier" : ""})`,
                )
                .join("; ") + "."}
        </p>
        <p className="mt-1 text-[10pt]">
          <strong>First-line response: </strong>
          {tier.response}
        </p>
      </section>

      {(["horizontal", "vertical"] as const).map((axis) => (
        <section key={axis} className="mt-4 break-inside-avoid">
          <h2 className="font-serif text-[12pt] font-semibold">
            {RUBRIC.axes[axis].name}: {RUBRIC.axes[axis].subtitle}
          </h2>
          <table className="mt-1 w-full border-collapse text-[9pt]">
            <thead>
              <tr>
                <th className="border border-black p-1 text-left">Dimension</th>
                <th className="border border-black p-1 text-left">Score</th>
                <th className="border border-black p-1 text-left">Paper wording</th>
              </tr>
            </thead>
            <tbody>
              {RUBRIC.dimensions
                .filter((d) => d.axis === axis)
                .map((d) => (
                  <tr key={d.id}>
                    <td className="border border-black p-1 align-top">
                      {d.id}. {d.name}
                    </td>
                    <td className="border border-black p-1 align-top whitespace-nowrap">
                      {scores[d.id]} ({RUBRIC.levels[scores[d.id]].label})
                    </td>
                    <td className="border border-black p-1 align-top">{d.levels[scores[d.id]]}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </section>
      ))}

      <footer className="mt-4 border-t border-black pt-2 text-[8pt]">
        <p>Reopen this exact scoring: {link}</p>
        <p>
          Source: {SITE.author}, {SITE.paperTitle}, manuscript v{SITE.paperVersion} (preprint, not
          peer reviewed). {SITE.paperDoiUrl} · {SITE.url}
        </p>
      </footer>
    </article>
  );
}
