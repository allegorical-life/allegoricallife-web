export const SITE = {
  name: "Allegorical Life",
  domain: "allegoricallife.org",
  url: "https://allegoricallife.org",
  description:
    "A two-pillar conceptual framework for analyzing autonomous AI agents: Allegorical Life (how agents persist and spread) and Allegorical Theology (how they relate to their makers' intent), with an interactive diagnostic audit rubric.",
  author: "Shenole Latimer",
  copyrightStartYear: 2026,
  repo: "https://github.com/shenole/allegorical-life",
  paperVersion: "1.3.1",
  /** Zenodo deposit of the paper. */
  paperDoi: "10.5281/zenodo.25178637",
  paperDoiUrl: "https://doi.org/10.5281/zenodo.25178637",
  paperTitle:
    "Allegorical Life and Allegorical Theology: A Two-Pillar Conceptual Framework for Analyzing Autonomous Artificial Intelligence Agents",
  /** Shown wherever the rubric or its output appears. */
  rubricDisclaimer:
    "Illustrative, unvalidated rubric from a non-peer-reviewed preprint. Scores are judgments, not measurements.",
} as const;

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/rubric", label: "Rubric" },
  { href: "/rubric/compare", label: "Incidents" },
  { href: "/paper", label: "Paper" },
  { href: "/quick-start", label: "Quick-Start" },
  { href: "/provenance", label: "Provenance" },
  { href: "/about", label: "About" },
] as const;
