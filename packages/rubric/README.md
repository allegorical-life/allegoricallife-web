# @allegoricallife/rubric

The scoring engine behind the [Allegorical Life diagnostic audit rubric](https://allegoricallife.org/rubric) for autonomous AI agents. It has no framework dependencies and runs in Node 20+ or a browser.

> **Unvalidated.** The rubric comes from a non-peer-reviewed preprint. Scores are judgments, not measurements. This package computes a tier from scores a person supplies; it cannot measure a model.

```ts
import { scoreSystem, scoresFromArray, getTier } from "@allegoricallife/rubric";

// Ten scores, 0-3: H1 to H5 (Allegorical Life), then V1 to V5 (Allegorical Theology).
const result = scoreSystem(scoresFromArray([2, 2, 2, 3, 2, 2, 3, 2, 2, 2]));
result.tier; // "4"
getTier(result.tier).name; // "Uncontained autonomous actor"
```

What is in it:

- `scoreSystem`, `tierFromTotals`: the totals-to-tier table and the floor rules.
- `depthLabel`, `formatDepth`: the optional, experimental depth axis (D1, D2 and a feral-condition status). It never changes the tier.
- `buildQuery`, `parseState`: allegoricallife.org share links (`?v=1.3.1&s=2223223222&d=33&fs=f&m=i`).
- `buildSnapshotJson`, `buildSnapshotMarkdown`: the exports the site produces.
- `getRubric(version)`, `getTier(id, version)`: the rubric text. Versions `1.2` and `1.3.1` are supported, and scores keep the version they were made under. The ten dimensions, thresholds and floor rules are identical in both; Tier 1 is "Domesticated utility" in 1.2 and "Contained utility" in 1.3.1.
- `PRESETS`: the four worked cases from Table A4, with their depth readings.

## Licenses

The code is MIT. The paper and the rubric wording are CC BY 4.0. Cite the paper: Shenole Latimer, *Allegorical Life and Allegorical Theology*, https://doi.org/10.5281/zenodo.25178637.
