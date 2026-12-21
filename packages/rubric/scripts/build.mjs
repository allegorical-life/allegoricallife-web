// Bundles the JavaScript with esbuild and emits type declarations with tsc.
import { execSync } from "node:child_process";
import { rmSync } from "node:fs";
import { build } from "esbuild";

rmSync("dist", { recursive: true, force: true });
await build({
  entryPoints: ["src/index.ts"],
  bundle: true,
  format: "esm",
  platform: "node",
  target: "node20",
  outfile: "dist/index.js",
});
execSync("pnpm exec tsc -p tsconfig.build.json", { stdio: "inherit" });
