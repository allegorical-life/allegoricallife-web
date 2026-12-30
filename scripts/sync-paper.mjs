#!/usr/bin/env node
/**
 * Copies the paper from the canonical provenance repo into this site and
 * records where it came from.
 *
 *   node scripts/sync-paper.mjs [path-to-allegoricallife-paper-repo]
 *
 * Default source: ../allegoricallife-paper (a sibling checkout of
 * github.com/allegorical-life/allegoricallife-paper). The PDF in that repo is canonical; the
 * Markdown is a rendering of it. Writes:
 *   content/v<version>/paper.md           (rendered by /paper and /quick-start)
 *   public/paper/<pdf name>.pdf     (the download link)
 *   content/v<version>/SOURCE.json        (source paths, byte sizes, SHA-256, time)
 */
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(process.argv[2] ?? join(root, "..", "allegoricallife-paper"));
const stem = "allegorical-life-and-allegorical-theology-conceptual-framework";
/** The manuscript version being synced. Older versions' folders are left as they are. */
const VERSION = "1.3.1";

const markdownSource = join(source, "paper", `${stem}.md`);
const found = /^Manuscript version (\S+)/m.exec(readFileSync(markdownSource, "utf8"))?.[1];
if (found !== VERSION) {
  console.error(`Expected manuscript version ${VERSION}, but ${markdownSource} says ${found ?? "nothing"}.`);
  process.exit(1);
}

const files = [
  { from: markdownSource, to: join(root, "content", `v${VERSION}`, "paper.md"), key: "markdown" },
  { from: join(source, "paper", `${stem}.pdf`), to: join(root, "public", "paper", `${stem}-v${VERSION}.pdf`), key: "pdf" },
];

const sha256 = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");

const record = {
  canonicalRepository: "https://github.com/allegorical-life/allegoricallife-paper",
  note: "The PDF in the canonical repository is the canonical version; the Markdown is a rendering of it. Re-run `pnpm sync:paper` after the paper changes.",
  paperVersion: VERSION,
  syncedAt: new Date().toISOString(),
  files: {},
};

for (const f of files) {
  mkdirSync(dirname(f.to), { recursive: true });
  copyFileSync(f.from, f.to);
  record.files[f.key] = {
    source: `paper/${f.from.split(/[\\/]/).pop()}`,
    copiedTo: f.to.replace(root, "").replace(/\\/g, "/").replace(/^\//, ""),
    bytes: statSync(f.to).size,
    sha256: sha256(f.to),
  };
  console.log(`copied ${record.files[f.key].source} -> ${record.files[f.key].copiedTo}`);
}

writeFileSync(join(root, "content", `v${VERSION}`, "SOURCE.json"), JSON.stringify(record, null, 2) + "\n");
console.log(`wrote content/v${VERSION}/SOURCE.json`);
