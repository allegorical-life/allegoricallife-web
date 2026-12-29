import { createInterface } from "node:readline";
import { writeFileSync, existsSync } from "node:fs";
import { DEPTH, RUBRIC, getRubric, type RubricVersion } from "@allegoricallife/rubric";
import { DEFAULT_FILE, InputError, SCORE_FILE_SCHEMA } from "./input";

/** Walks through each dimension and writes a score file. */
export async function runInit(opts: {
  file: string;
  force: boolean;
  version: RubricVersion;
  stdin: NodeJS.ReadableStream;
  out: (text: string) => void;
}): Promise<void> {
  if (existsSync(opts.file) && !opts.force) {
    throw new InputError(`${opts.file} already exists. Pass --force to overwrite it.`);
  }
  const rl = createInterface({ input: opts.stdin });
  const lines = rl[Symbol.asyncIterator]();
  const ask = async (prompt: string): Promise<string> => {
    opts.out(prompt);
    const next = await lines.next();
    if (next.done) throw new InputError("Input ended before the questionnaire was finished. Nothing was written.");
    return next.value.trim();
  };
  const askScore = async (prompt: string): Promise<number> => {
    for (;;) {
      const answer = await ask(prompt);
      if (/^[0-3]$/.test(answer)) return Number(answer);
      opts.out("  Please enter 0, 1, 2 or 3.\n");
    }
  };

  try {
    opts.out(`${RUBRIC.disclaimer}\n\nScore each dimension 0 to 3 using the wording shown. Press Enter to skip an optional line.\n`);
    const label = await ask("\nWhat are you scoring (a name for the system)? ");
    const scores: Record<string, unknown> = {};
    for (const d of getRubric(opts.version).dimensions) {
      opts.out(`\n${d.id} ${d.name}\n  ${d.question}\n`);
      d.levels.forEach((text, i) => opts.out(`  ${i}: ${text}\n`));
      const score = await askScore(`${d.id} score (0-3): `);
      const reason = await ask("  One-line reason (optional): ");
      scores[d.id] = reason ? { score, reason } : score;
    }
    const file: Record<string, unknown> = {
      schema: SCORE_FILE_SCHEMA,
      rubricVersion: opts.version,
      ...(label ? { label } : {}),
      scores,
    };
    if (opts.version !== "1.2") {
      for (;;) {
        const mode = await ask(`\nScoring mode (${DEPTH.modes.map((m) => m.id).join(", ")}; Enter to skip): `);
        if (!mode || DEPTH.modes.some((m) => m.id === mode)) {
          if (mode) file.mode = mode;
          break;
        }
        opts.out("  Please choose one of the listed values.\n");
      }
      const want = await ask("Add the experimental depth reading? (y/N) ");
      if (/^y/i.test(want)) {
        const depth: Record<string, unknown> = {};
        for (const d of DEPTH.dimensions) {
          opts.out(`\n${d.id} ${d.name}\n  ${d.question}\n`);
          d.levels.forEach((text, i) => opts.out(`  ${i}: ${text}\n`));
          depth[d.id] = await askScore(`${d.id} score (0-3): `);
        }
        for (;;) {
          const status = await ask(`Feral-condition status (${DEPTH.statuses.map((s) => s.id).join(", ")}): `);
          if (DEPTH.statuses.some((s) => s.id === status)) {
            depth.status = status;
            break;
          }
          opts.out("  Please choose one of the listed values.\n");
        }
        file.depth = depth;
      }
    }
    writeFileSync(opts.file, JSON.stringify(file, null, 2) + "\n");
    opts.out(`\nWrote ${opts.file}. Run \`allegorical-life score${opts.file === DEFAULT_FILE ? "" : ` ${opts.file}`}\` to see the result.\n`);
  } finally {
    rl.close();
  }
}
