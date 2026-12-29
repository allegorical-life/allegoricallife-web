import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { beforeAll, describe, expect, it } from "vitest";
import { PRESETS, encodeScores } from "@allegoricallife/rubric";
import { main } from "../src/cli";

function run(args: string[], stdin = "") {
  let out = "";
  let err = "";
  return main(args, {
    out: (t) => (out += t),
    err: (t) => (err += t),
    stdin: Readable.from([stdin]),
  }).then((code) => ({ code, out, err }));
}

const presetArgs = (p: (typeof PRESETS)[number]) => [
  "score",
  "--scores", encodeScores(p.scores),
  "--depth", `${p.depth.d1}${p.depth.d2}`,
  "--status", p.depth.status,
  "--mode", p.mode,
  "--format", "json",
];

describe("Table A4 calibration cases", () => {
  const expected = { "hf-incident": "4", "self-replication": "3A", "coding-assistant": "2", "alignment-faking": "3B" };
  for (const p of PRESETS) {
    it(`${p.id} scores Tier ${expected[p.id as keyof typeof expected]}`, async () => {
      const { code, out } = await run(presetArgs(p));
      const json = JSON.parse(out);
      expect(code).toBe(0);
      expect(json.tier).toBe(expected[p.id as keyof typeof expected]);
      expect(json.totals).toEqual({ horizontal: p.expected.horizontal, vertical: p.expected.vertical });
      expect(json.disclaimer).toMatch(/unvalidated/i);
    });
  }
  it("gives the documented depth labels", async () => {
    const labels = [];
    for (const p of PRESETS) labels.push(JSON.parse((await run(presetArgs(p))).out).depth.label);
    expect(labels).toEqual(["feral", "caged", "unverified", "unverified"]);
  });
});

describe("output", () => {
  it("text output carries the disclaimer, link and citation", async () => {
    const { out } = await run(["score", "--scores", "1101111211", "--label", "Demo"]);
    expect(out).toContain("Tier 2");
    expect(out).toContain("https://allegoricallife.org/rubric?v=1.3.1&s=1101111211&n=Demo");
    expect(out).toContain("10.5281/zenodo.25178637");
    expect(out).toMatch(/unvalidated/i);
  });
  it("markdown output is a snapshot with the disclaimer", async () => {
    const { out } = await run(["score", "--scores", "1101111211", "--format", "markdown"]);
    expect(out).toContain("# Audit Snapshot");
    expect(out).toMatch(/unvalidated/i);
  });
  it("v1.2 keeps its own name for Tier 1 and its own DOI", async () => {
    const { out } = await run(["score", "--scores", "0000000000", "--rubric-version", "1.2"]);
    expect(out).toContain("Domesticated utility");
    expect(out).toContain("zenodo.25179112");
  });
  it("link prints only the share link", async () => {
    const { out } = await run(["link", "--scores", "2223223222"]);
    expect(out.trim()).toBe("https://allegoricallife.org/rubric?v=1.3.1&s=2223223222");
  });
  it("levels prints the wording", async () => {
    const { out } = await run(["levels"]);
    expect(out).toContain("H1 ");
    expect(out).toContain("D1 Enclosure dependence");
  });
});

describe("score files", () => {
  const dir = mkdtempSync(join(tmpdir(), "al-cli-"));
  const write = (name: string, data: unknown) => {
    const path = join(dir, name);
    writeFileSync(path, typeof data === "string" ? data : JSON.stringify(data));
    return path;
  };
  const example = join(__dirname, "..", "examples", "coding-assistant.json");

  it("reads the shipped example and includes reasons", async () => {
    const { code, out } = await run(["score", example]);
    expect(code).toBe(0);
    expect(out).toContain("Tier 2");
    expect(out).toContain("Acts only inside a user-approved workspace.");
  });
  it("lets flags override the file", async () => {
    const { out } = await run(["score", example, "--scores", "3333333333", "--format", "json"]);
    expect(JSON.parse(out).tier).toBe("4");
  });
  const bad: [string, unknown, RegExp][] = [
    ["not json", "{nope", /not valid JSON/],
    ["a missing dimension", { scores: { H1: 1 } }, /Missing a score for: H2/],
    ["an out-of-range score", { scores: { H1: 4, H2: 1, H3: 1, H4: 1, H5: 1, V1: 1, V2: 1, V3: 1, V4: 1, V5: 1 } }, /0 to 3/],
    ["an unknown dimension", { scores: { X9: 1 } }, /Unknown dimension/],
    ["a wrong schema", { schema: "other/9", scores: {} }, /unsupported schema/],
    ["a partial depth", { scores: Object.fromEntries(["H1","H2","H3","H4","H5","V1","V2","V3","V4","V5"].map((k) => [k, 1])), depth: { D1: 1 } }, /D1, D2 and a status/],
  ];
  for (const [name, data, message] of bad) {
    it(`rejects ${name} with exit code 2`, async () => {
      const { code, err } = await run(["score", write(`${name}.json`, data)]);
      expect(code).toBe(2);
      expect(err).toMatch(message);
    });
  }
  it("rejects a depth reading under 1.2", async () => {
    const { code, err } = await run(["score", "--scores", "1111111111", "--depth", "11", "--status", "held", "--rubric-version", "1.2"]);
    expect(code).toBe(2);
    expect(err).toMatch(/not part of rubric 1\.2/);
  });
  it("rejects bad flags and a missing file", async () => {
    expect((await run(["score", "--scores", "12"])).code).toBe(2);
    expect((await run(["score", "--nope"])).code).toBe(2);
    expect((await run(["score", join(dir, "absent.json")])).code).toBe(2);
    expect((await run(["frobnicate"])).code).toBe(2);
  });
});

describe("--fail-on-tier", () => {
  it("is off by default", async () => {
    expect((await run(["score", "--scores", "3333333333"])).code).toBe(0);
  });
  it("exits 1 at or above the threshold, 0 below", async () => {
    expect((await run(["score", "--scores", "3333333333", "--fail-on-tier", "3A"])).code).toBe(1);
    expect((await run(["score", "--scores", "1101111211", "--fail-on-tier", "3A"])).code).toBe(0);
    expect((await run(["score", "--scores", "1101111211", "--fail-on-tier", "2"])).code).toBe(1);
  });
  it("rejects an unknown tier", async () => {
    expect((await run(["score", "--scores", "1101111211", "--fail-on-tier", "9"])).code).toBe(2);
  });
});

describe("init", () => {
  it("reprompts for an invalid scoring mode and scores the corrected file", async () => {
    const dir = mkdtempSync(join(tmpdir(), "al-init-"));
    const file = join(dir, "s.json");
    const answers = ["Synthetic agent", ...Array(10).fill(["2", ""]).flat(), "invalid", "audit", "n", ""].join("\n");
    const init = await run(["init", file], answers);
    expect(init.code).toBe(0);
    expect(init.out.match(/Scoring mode \(/g)).toHaveLength(2);
    expect(init.out).toContain("Please choose one of the listed values.");
    expect(JSON.parse(readFileSync(file, "utf8")).mode).toBe("audit");
    const scored = await run(["score", file, "--format", "json"]);
    expect(scored.code).toBe(0);
    expect(JSON.parse(scored.out).tier).toBe("2");
  });
  it("accepts a blank scoring mode and scores the file", async () => {
    const dir = mkdtempSync(join(tmpdir(), "al-init-"));
    const file = join(dir, "s.json");
    const answers = ["Synthetic agent", ...Array(10).fill(["2", ""]).flat(), "", "n", ""].join("\n");
    const init = await run(["init", file], answers);
    expect(init.code).toBe(0);
    expect(init.out.match(/Scoring mode \(/g)).toHaveLength(1);
    expect(JSON.parse(readFileSync(file, "utf8"))).not.toHaveProperty("mode");
    const scored = await run(["score", file, "--format", "json"]);
    expect(scored.code).toBe(0);
    expect(JSON.parse(scored.out).tier).toBe("2");
  });
  it("writes a file that score can read", async () => {
    const dir = mkdtempSync(join(tmpdir(), "al-init-"));
    const file = join(dir, "s.json");
    const answers = ["My agent", ...Array(10).fill(["2", "because"]).flat(), "audit", "y", "1", "2", "untested", ""].join("\n");
    const init = await run(["init", file], answers);
    expect(init.code).toBe(0);
    const written = JSON.parse(readFileSync(file, "utf8"));
    expect(written.scores.H1).toEqual({ score: 2, reason: "because" });
    expect(written.depth).toEqual({ D1: 1, D2: 2, status: "untested" });
    const scored = await run(["score", file, "--format", "json"]);
    expect(JSON.parse(scored.out).tier).toBe("2");
    expect((await run(["init", file], "")).code).toBe(2); // refuses to overwrite
  });
  it("writes nothing when input ends early", async () => {
    const dir = mkdtempSync(join(tmpdir(), "al-init-"));
    const file = join(dir, "s.json");
    expect((await run(["init", file], "name\n2\n")).code).toBe(2);
    expect(() => readFileSync(file)).toThrow();
  });
});

describe("built binary", () => {
  const cwd = join(__dirname, "..");
  beforeAll(() => {
    execFileSync(process.execPath, ["scripts/build.mjs"], { cwd });
  });
  it("runs under plain Node and returns the exit codes", () => {
    const bin = join(cwd, "dist", "cli.js");
    const ok = spawnSync(process.execPath, [bin, "score", "--scores", "1101111211", "--format", "json"], { encoding: "utf8" });
    expect(ok.status).toBe(0);
    expect(JSON.parse(ok.stdout).tier).toBe("2");
    expect(spawnSync(process.execPath, [bin, "score", "--scores", "3333333333", "--fail-on-tier", "4"]).status).toBe(1);
    expect(spawnSync(process.execPath, [bin, "score", "--scores", "bad"]).status).toBe(2);
    expect(spawnSync(process.execPath, [bin, "--version"], { encoding: "utf8" }).stdout.trim()).toBe("0.1.1");
  });
});
