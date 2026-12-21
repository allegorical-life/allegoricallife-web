import { readFileSync, existsSync } from "node:fs";
import { parseArgs } from "node:util";
import { TIER_ORDER, TIER_RANK, CURRENT_VERSION, type TierId } from "@allegoricallife/rubric";
import pkg from "../package.json";
import { DEFAULT_FILE, InputError, buildInput, parseScoreFile, parseVersion, type Overrides } from "./input";
import { runInit } from "./init";
import { evaluate, render, renderLevels, shareLink, type Format } from "./report";

const HELP = `allegorical-life ${pkg.version}

Score an AI agent or project on the Allegorical Life rubric. You supply the
judgments (0 to 3 on ten dimensions); this tool computes the tier and, from
rubric 1.3.1, the optional depth label. It does not measure anything itself.

Usage
  allegorical-life init [file]       Answer the questions and write a score file
  allegorical-life score [file]      Show the result for a score file
  allegorical-life link [file]       Print the allegoricallife.org share link
  allegorical-life levels            Print the rubric wording for scoring

Options
  --scores <10 digits>      Scores in H1..H5, V1..V5 order, e.g. 2223223222
  --depth <2 digits>        D1 and D2 (rubric 1.3.1), e.g. 33
  --status <id>             held | untested | failed-test | failed-field
  --mode <id>               design | audit | incident
  --label <text>            Name of what you are scoring
  --rubric-version <v>      1.3.1 (default) or 1.2
  --format <f>              text (default) | json | markdown
  --fail-on-tier <tier>     Exit 1 if the tier is this or more severe (1, 2, 3A, 3B, 4)
  --force                   init: overwrite an existing file
  -h, --help, -v, --version

The default file is ${DEFAULT_FILE}. Exit codes: 0 ok, 1 --fail-on-tier met, 2 invalid input.
Docs: https://allegoricallife.org/developers
`;

export interface Io {
  out: (text: string) => void;
  err: (text: string) => void;
  stdin: NodeJS.ReadableStream;
}

export async function main(argv: string[], io: Io): Promise<number> {
  try {
    const { values, positionals } = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        scores: { type: "string" },
        depth: { type: "string" },
        status: { type: "string" },
        mode: { type: "string" },
        label: { type: "string" },
        "rubric-version": { type: "string" },
        format: { type: "string" },
        "fail-on-tier": { type: "string" },
        force: { type: "boolean" },
        help: { type: "boolean", short: "h" },
        version: { type: "boolean", short: "v" },
      },
    });
    if (values.version) return io.out(`${pkg.version}\n`), 0;
    const [command, fileArg] = positionals;
    if (values.help || !command) return io.out(HELP), 0;
    if (positionals.length > 2) throw new InputError(`Too many arguments: ${positionals.slice(2).join(" ")}`);

    const format = (values.format ?? "text") as Format;
    if (!["text", "json", "markdown"].includes(format)) throw new InputError(`--format must be text, json or markdown.`);
    const threshold = values["fail-on-tier"];
    if (threshold !== undefined && !(TIER_ORDER as readonly string[]).includes(threshold)) {
      throw new InputError(`--fail-on-tier must be one of ${TIER_ORDER.join(", ")}.`);
    }
    const overrides: Overrides = {
      version: values["rubric-version"],
      label: values.label,
      mode: values.mode,
      scores: values.scores,
      depth: values.depth,
      status: values.status,
    };

    if (command === "levels") {
      io.out(renderLevels(values["rubric-version"] ? parseVersion(values["rubric-version"]) : CURRENT_VERSION));
      return 0;
    }
    if (command === "init") {
      await runInit({
        file: fileArg ?? DEFAULT_FILE,
        force: values.force ?? false,
        version: values["rubric-version"] ? parseVersion(values["rubric-version"]) : CURRENT_VERSION,
        stdin: io.stdin,
        out: io.out,
      });
      return 0;
    }
    if (command !== "score" && command !== "link") {
      throw new InputError(`Unknown command "${command}". Run with --help to see the commands.`);
    }

    // Scores on the command line need no file; otherwise read the named or default one.
    let file = null;
    if (!(values.scores !== undefined && fileArg === undefined)) {
      const path = fileArg ?? DEFAULT_FILE;
      if (!existsSync(path)) {
        throw new InputError(
          fileArg ? `Cannot find ${path}.` : `Cannot find ${DEFAULT_FILE}. Run \`allegorical-life init\` or pass --scores.`,
        );
      }
      file = parseScoreFile(readFileSync(path, "utf8"), path);
    }
    const input = buildInput(file, overrides);

    if (command === "link") io.out(`${shareLink(input)}\n`);
    else io.out(render(input, format));

    if (threshold !== undefined) {
      const { result } = evaluate(input);
      if (TIER_RANK[result.tier] >= TIER_RANK[threshold as TierId]) {
        io.err(`Tier ${result.tier} is at or above the --fail-on-tier threshold (${threshold}).\n`);
        return 1;
      }
    }
    return 0;
  } catch (e) {
    if (e instanceof InputError || (e instanceof TypeError && "code" in e && String(e.code).startsWith("ERR_PARSE_ARGS"))) {
      io.err(`Error: ${(e as Error).message}\n`);
      return 2;
    }
    throw e;
  }
}
