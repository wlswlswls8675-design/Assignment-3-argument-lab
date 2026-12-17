# Argument Lab

Argument Lab is a client-side learning tool for propositional logic. Students can enter premises and a conclusion, inspect every truth assignment, find counterexamples, and test hypothetical repairs. Formal validity is kept separate from the factual truth of the premises.

**Deployment URL:** https://assignment-3-argument-lab-wq2g.vercel.app/

**Instructor evaluation guide:** [EXAMPLES.md](EXAMPLES.md) provides reproducible inputs and verified expected results for the main workflows.

## Features

- **Home:** introduction, worked example, and links to the analyzer and library.
- **Analyzer:** editable premises and conclusion, syntax feedback, validity and consistency checks, truth tables, counterexamples, and candidate additional premises. Applying a candidate reruns the analysis. Inconsistent premises are reported as vacuously valid under classical logic.
- **Logic Library:** explanations of connectives, satisfiability, validity, and inference patterns; examples can be loaded into the analyzer. A truth-table comparison checks formula equivalence.
- **Natural-language input:** limited, local rules suggest symbolic translations for supported Korean and English sentences. The user can review variable meanings and formulas before confirming them. The resulting prose analysis includes a formal repair and a rebuttal where applicable.
- **Learning feedback:** supported inference patterns, selected formal fallacies, redundant premises, formula classifications, and a truth-table result legend.
- **Privacy:** the logic engine runs in the browser. There is no account, backend, database, external AI API, or training dataset. The current editor draft is stored in browser local storage.

## Technology

React, TypeScript, Vite, HTML, CSS, Vitest, and Playwright. The production output is a static site. Fonts are bundled locally.

## Run locally

Use Node.js 22.12 or newer and npm. From the project directory:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

```bash
npm test             # logic and natural-language unit tests
npm run build        # TypeScript check and static production build
npm run preview      # preview the built site
```

For browser tests, first start the development server, then run:

```bash
npx playwright install chromium
npm run test:browser
```

Browser tests use `http://localhost:5173` by default. Set `LAB_URL` to test another base URL. Screenshots go to the ignored `artifacts/` directory.

## Formula syntax

Variables start with a letter and may contain letters, digits, and underscores. Case is ignored. Examples: `P`, `Q`, `RAIN_1`. At most **10 distinct variables** and **12 premises** are supported. Each formula is limited to 500 characters.

| Connective | Accepted input |
| --- | --- |
| Negation | `¬P`, `!P`, `~P`, `NOT P` |
| Conjunction | `P ∧ Q`, `P & Q`, `P && Q`, `P AND Q` |
| Disjunction | `P ∨ Q`, `P \| Q`, `P \|\| Q`, `P OR Q` |
| Implication | `P → Q`, `P -> Q`, `P => Q` |
| Biconditional | `P ↔ Q`, `P <-> Q`, `P <=> Q`, `P IFF Q` |

Precedence is negation, conjunction, disjunction, implication, then biconditional. Implication associates to the right. Parentheses can make grouping explicit.

## How the analysis works

For premises Γ and conclusion C, a counterexample satisfies **Γ ∧ ¬C**. The argument is valid if no counterexample exists. Consistency is checked separately by asking whether Γ has any satisfying assignment. The engine enumerates all `2^n` assignments for `n` variables and is intended for education rather than industrial SAT solving.

The refinement search considers literals and simple implications over existing variables. A candidate is shown only if adding it leaves the premises satisfiable and eliminates every counterexample. Candidates equivalent to the conclusion or redundant with the existing premises are excluded. Suggested premises are hypothetical and need independent justification.

## Known limitations

- Natural-language interpretation is rule-based and does not understand unrestricted prose. Ambiguous meanings, tense, scope, and equivalent or opposite expressions may need user correction. Unsupported constructions are rejected or flagged for review.
- A formally valid argument may rely on factually false premises. The app does not verify real-world claims or supply evidence.
- Refinement searches a bounded set. No candidate found does not mean no possible repair exists.
- The truth-table view paginates at 32 rows and scrolls horizontally when necessary.
- A separate premise-to-conclusion graph and general-purpose AI translation are not included.

## GitHub and Vercel

The source is published at https://github.com/wlswlswls8675-design/Assignment-3-argument-lab and the static site is deployed at the URL above. The project includes `package-lock.json`, `.gitignore`, and `vercel.json`. Vercel uses the Vite framework preset, `npm run build` as the build command, and `dist` as the output directory. No environment variables are required. The public site returned HTTP 200, its JavaScript and CSS assets loaded, and the existing Playwright browser checks passed against the deployed URL on December 17, 2026.

The repository can be reviewed with `git status` before committing. Do not include `node_modules/`, `dist/`, `.vercel/`, `artifacts/`, or Playwright output in a commit. The source and tests are in `src/`; browser checks are in `scripts/`.
