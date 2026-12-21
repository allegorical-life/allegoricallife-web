import type { RubricVersion } from "./types";

/** What to cite for scores made under each rubric version. */
export const PAPER = {
  author: "Shenole Latimer",
  title:
    "Allegorical Life and Allegorical Theology: A Two-Pillar Conceptual Framework for Analyzing Autonomous Artificial Intelligence Agents",
  siteUrl: "https://allegoricallife.org",
} as const;

/**
 * The current version cites the Zenodo DOI that covers all versions. Version 1.2
 * keeps the DOI it was scored under.
 */
export const DOIS: Record<RubricVersion, string> = {
  "1.2": "10.5281/zenodo.25179112",
  "1.3.1": "10.5281/zenodo.25178637",
};
