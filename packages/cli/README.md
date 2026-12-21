# @allegoricallife/cli

Score an AI agent or project on the [Allegorical Life rubric](https://allegoricallife.org/rubric) from your terminal or CI.

> **You supply the judgments; the tool does the arithmetic.** The rubric rates ten dimensions from 0 to 3 and cannot be measured automatically. It is an illustrative, unvalidated rubric from a non-peer-reviewed preprint, so scores are judgments, not measurements. Every output says so.

## Use

```sh
npx @allegoricallife/cli init        # answer the questions, writes allegorical-life.json
npx @allegoricallife/cli score       # tier, totals, floor rules, depth label, share link
```

Without a file, pass the scores directly (H1..H5 then V1..V5):

```sh
allegorical-life score --scores 2223223222 --depth 33 --status failed-field --mode incident --label "My agent"
```

| Command | What it does |
|---|---|
| `init [file]` | Interactive questionnaire showing each level's wording. Writes a score file. |
| `score [file]` | Prints the result. `--format text` (default), `json` or `markdown`. |
| `link [file]` | Prints the allegoricallife.org share link for the same scores. |
| `levels` | Prints the rubric wording, so you can score without the website. |

Options: `--scores`, `--depth`, `--status`, `--mode`, `--label`, `--rubric-version` (`1.3.1` default, or `1.2`), `--format`, `--fail-on-tier`, `--force`. Flags override the file.

## Score file

```json
{
  "schema": "allegorical-life.score/1",
  "rubricVersion": "1.3.1",
  "label": "Coding assistant",
  "mode": "audit",
  "scores": {
    "H1": { "score": 1, "reason": "Acts only inside an approved workspace." },
    "H2": 1, "H3": 0, "H4": 1, "H5": 1,
    "V1": 1, "V2": 2, "V3": 1, "V4": 1, "V5": 1
  },
  "depth": { "D1": 1, "D2": 1, "status": "untested" }
}
```

A score is a number or `{ "score", "reason", "evidence" }`. The `depth` block is optional and experimental (rubric 1.3.1 only); it never changes the tier. A [JSON Schema](./schema/allegorical-life.score.schema.json) is included; see [`examples/`](./examples).

## Exit codes

- `0`: success. This is the default whatever the tier, so the tool reports without failing builds.
- `1`: `--fail-on-tier <tier>` was given and the tier is at or above it (`1`, `2`, `3A`, `3B`, `4`).
- `2`: invalid input, with a message saying what to fix.

## Versions

Scores are labeled with the rubric version they were made under. A `1.2` file is scored and cited as v1.2 (Tier 1 is "Domesticated utility" there, "Contained utility" in 1.3.1). Both versions share the same dimensions and thresholds.

## License

MIT for the code. The rubric text and paper are CC BY 4.0. Cite the DOI printed in the output.
