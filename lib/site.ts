import { CURRENT_VERSION, DOIS, PAPER } from "@allegoricallife/rubric";

export const SITE = {
  name: "Allegorical Life",
  domain: "allegoricallife.org",
  url: "https://allegoricallife.org",
  description:
    "A two-pillar conceptual framework for analyzing autonomous AI agents: Allegorical Life (how agents persist and spread) and Allegorical Theology (how they relate to their makers' intent), with an interactive diagnostic audit rubric.",
  author: PAPER.author,
  copyrightStartYear: 2026,
  /** The paper, its PDF and the ideation transcript. */
  repo: "https://github.com/allegorical-life/allegoricallife-paper",
  /** This website, the rubric package and the command-line tool. */
  codeRepo: "https://github.com/allegorical-life/allegoricallife-web",
  /** Built from CONTRIBUTING.md by scripts/build-contributing-pdf.mjs. */
  contributingPdf: "/contributing/allegorical-life-contributing-guide.pdf",
  contributingUrl: "https://github.com/allegorical-life/allegoricallife-web/blob/master/CONTRIBUTING.md",
  codeLicenseUrl: "https://github.com/allegorical-life/allegoricallife-web/blob/master/LICENSE",
  textLicenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  paperVersion: CURRENT_VERSION,
  /** Zenodo deposit of the paper. */
  paperDoi: DOIS[CURRENT_VERSION],
  paperDoiUrl: `https://doi.org/${DOIS[CURRENT_VERSION]}`,
  paperTitle: PAPER.title,
  /** Shown wherever the rubric or its output appears. */
  rubricDisclaimer:
    "Illustrative, unvalidated rubric from a non-peer-reviewed preprint. Scores are judgments, not measurements.",
} as const;

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/quick-start", label: "Quick-Start" },
  { href: "/rubric", label: "Rubric" },
  { href: "/rubric/compare", label: "Incidents" },
  { href: "/paper", label: "Paper" },
  { href: "/developers", label: "Developers" },
  { href: "/provenance", label: "Provenance" },
  { href: "/about", label: "About" },
] as const;
