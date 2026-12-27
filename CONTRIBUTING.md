# Contributing to Allegorical Life

Thank you for your interest. Allegorical Life is a free, open framework for thinking about the risks of AI agents. It has a paper, a scoring rubric, an archive of real incidents, and tools for using the rubric in your own work.

**What the project needs most is independent scores.** The rubric has not been validated. Nobody yet knows whether two people who look at the same incident will reach the same result. You can help find out, and you don't need to write any code.

Shenole Latimer wrote the framework and maintains the project alone. You can expect a first reply within 7 days.

## Ways to help

| What you can do | What it takes |
|---|---|
| [Score an incident](#score-an-incident-independently) | Careful reading. No code. |
| [Suggest or correct an incident](#suggest-or-correct-an-incident) | A public source. No code. |
| [Improve the code](#improve-the-code) | TypeScript or JavaScript |
| [Add examples or documentation](#add-examples-or-documentation) | Clear writing, and sometimes a little setup |

Suggestions, scores and corrections are sent as GitHub issues, which are public messages to the project. You need a free [GitHub account](https://github.com/signup).

## Score an incident independently

The aim is to compare your judgment with other people's. Disagreement is useful, so there is no right answer to match.

**Score first, then look.** Please don't open the incident's page on allegoricallife.org or look at its tier until you have finished, and don't read other people's submissions first. If you have already seen a score, you can still take part. Just say so.

### 1. Choose an incident

These five are a good place to start, because each has a news report and a first-hand account from an organization involved. The links go straight to the sources, so you won't see any scores.

| Incident | Sources |
|---|---|
| Sakana's AI Scientist, August 2024 | [Euronews](https://www.euronews.com/next/2024/09/07/ai-scientist-created-to-run-its-own-experiments-what-will-this-mean-for-scientific-discove), [Sakana AI](https://sakana.ai/ai-scientist/) |
| Hacking campaign using Claude Code, November 2025 | [Fortune](https://fortune.com/2025/11/14/anthropic-disrupted-first-documented-large-scale-ai-cyberattack-claude-agentic/), [Anthropic](https://www.anthropic.com/news/disrupting-AI-espionage) |
| Claude models in cybersecurity tests, July 2026 | [ABC News](https://abcnews.com/Business/anthropic-ai-models-escaped-test-hacked-3-organizations/story?id=135256212), [Anthropic](https://www.anthropic.com/news/investigating-incidents-cybersecurity-evals) |
| UK AI Security Institute cyber test, August 2026 | [CNBC](https://www.cnbc.com/2026/08/05/anthropic-mythos-openai-security-breaches.html), [AI Security Institute](https://www.aisi.gov.uk/blog/incident-report-unsanctioned-agent-behaviour-during-cyber-testing) |
| OpenAI internal research agents, December 2026 | [Fortune](https://fortune.com/2026/12/21/openai-shuts-down-rogue-ai-agents-wedding-poetry-daughter-model/), [OpenAI](https://openai.com/safety-alignment/misalignment-reports/unexpected-goal-drift-during-use-of-an-internal-model-outside-its-approved-safety-case/) |

### 2. Score it

Read the sources, then score all ten dimensions from 0 to 3. Use whichever tool you prefer:

- **On the website:** open the [rubric](https://allegoricallife.org/rubric), choose your scores and copy the share link. Write down a one-line reason for each score as you go, because the website doesn't record reasons.
- **In a terminal:** run the command below. It shows the wording for each level, asks for your reasons and saves everything to a file. It needs [Node.js](https://nodejs.org) 20.9 or later.

```sh
npx @allegoricallife/cli init my-score.json
```

Three rules keep scores comparable:

- Score only what the sources report, not what you suspect.
- If the sources say nothing about a dimension, give the lowest level that fits what is reported, and write "Not reported."
- Give a 3 on V1, V3 or H3 only when a source describes that behavior. A 3 on any of these can raise the tier by itself.

The depth reading is optional and experimental. You can skip it.

### 3. Send it

Fill in the [independent score form](https://github.com/allegorical-life/allegoricallife-web/issues/new?template=independent-score.yml), and add the incident's name to the title. It asks for:

- your share link or the contents of your score file
- a one-line reason for each of the ten scores
- the sources you read
- whether you had already seen any score for this incident
- any connection you have to the organizations involved
- whether you used AI, and how
- anything that was unclear or hard to score (optional)

The judgments should be your own. Scores produced by an AI model can't show whether people agree.

## Suggest or correct an incident

The archive covers events since January 2024 in which **an AI system acted on its own**: it escaped limits, deceived the people overseeing it, persisted, spread, or took actions nobody authorized. Deployed products, safety tests and research all count. Deepfakes, biased output and bad chatbot advice do not.

[Open an issue](https://github.com/allegorical-life/allegoricallife-web/issues/new) with:

- what happened, in two or three sentences of your own
- the date
- links to public sources you have read, including at least one news report for a new incident
- anything that is disputed or unclear

Extra sources for existing entries are especially welcome, because many cite only one. For a correction, link the entry and the source that supports the change.

To draft the entry yourself, follow the [incident drafting rules](https://github.com/allegorical-life/allegoricallife-web/blob/master/docs/incident-triage.md) and open a pull request.

## Improve the code

Bug fixes, tests and clearer error messages are welcome. The project has three repositories:

| Repository | What it holds |
|---|---|
| [allegoricallife-web](https://github.com/allegorical-life/allegoricallife-web) | The website, command-line tool, scoring package and incident archive |
| [rubric-action](https://github.com/allegorical-life/rubric-action) | The GitHub Action |
| [allegoricallife-paper](https://github.com/allegorical-life/allegoricallife-paper) | The paper and the record of how it was developed |

To work on the website, command-line tool or scoring package, you need Node.js 20.9 or later and [pnpm](https://pnpm.io/installation). Fork `allegoricallife-web` on GitHub, then run:

```sh
git clone https://github.com/YOUR-USERNAME/allegoricallife-web.git
cd allegoricallife-web
pnpm install
pnpm dev        # runs the site at http://localhost:3000
```

Before you open a pull request, which is a proposed change for review:

1. Make your change on a new branch, and keep it to one topic.
2. Add or update a test if the behavior changes.
3. Run `pnpm check`. It covers types, code style, unit tests and color contrast.
4. If you changed a page, also run `pnpm build && pnpm test:e2e`. The first time, run `pnpm exec playwright install chromium` beforehand.
5. In the pull request, say what changed, why, and how you tested it.

The same checks run automatically on your pull request.

## Add examples or documentation

These are good first contributions:

- a sample score file for a kind of agent that isn't covered yet
- setup help for a step that confused you
- a guide to running the command-line tool on a service other than GitHub Actions, such as GitLab CI

Sample scores for made-up systems should say that they are illustrative.

## Ask first

Please open an issue before you start work on any of these:

- **Rubric wording or scoring rules.** They have to match the published paper.
- **Changes to the paper's argument.** Critiques are welcome. The author decides what goes into the paper.
- **Large new features.** A short conversation can save you wasted work.

## What can't be accepted

- Confidential or private information.
- Claims about a company, product or person without a public source.
- AI-written submissions that nobody has checked. AI help is fine if you say how you used it and have checked the result yourself. This project [discloses its own use of AI](https://allegoricallife.org/provenance) too.

## Report a security problem

Please don't describe a security problem in a public issue. Open the affected repository's **Security** tab and choose **Report a vulnerability** to send a private report. If you don't see that button, open an issue saying only that you have a security report, and leave out the details.

## What happens next

You can expect a first reply within 7 days. It may be a question, a request for changes, or an explanation of why something doesn't fit. Not everything can be accepted, but you will be told why.

Please be patient and respectful with everyone. Criticize ideas as strongly as you like, but not people.

## Licenses and credit

By contributing, you agree to share your work under the project's licenses, and you confirm that you have the right to do so:

- **Code:** [MIT](https://github.com/allegorical-life/allegoricallife-web/blob/master/LICENSE)
- **Paper and rubric text, scores, incident entries and documentation:** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

You keep the copyright to your work. Issues and pull requests are public and show your GitHub username. If you would like to be credited under another name, say so in your submission.
