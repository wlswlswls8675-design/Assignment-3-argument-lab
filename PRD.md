# Argument Lab

**Product Requirements Document · Version 1.2**
Introduction to AI Programming — Assignment 3 · Fall 2026
December 17, 2026 · Revised specification after local verification; publication status updated after public verification

**Product promise:** Help learners move from checking an argument to understanding why it succeeds or fails, and to testing a defensible formal revision.

## 1. Product Overview

Argument Lab is a browser-based educational service for classical propositional logic. Students often study truth tables and inference rules separately, making it difficult to diagnose invalid arguments or identify missing assumptions. The service connects formula construction, guided sentence translation, exhaustive logical verification, counterexamples and hypothetical revisions in a single workflow.

Unlike a basic truth-table generator, Argument Lab explains the relationship between premises and a conclusion and allows learners to test changes immediately. It evaluates formal structure, not the factual truth or persuasiveness of real-world claims.

## 2. Target Users

| User group | Need / expected use |
| --- | --- |
| Primary: students in logic, discrete mathematics and critical thinking | Check homework-style examples, diagnose invalid reasoning and learn how a counterexample disproves an inference. |
| Secondary: instructors and independent learners | Prepare worked examples, compare formulas and practice inference patterns without installing software. |

## 3. Project Goals

Deliver three navigable sections and a deterministic, client-side analyzer supporting up to 10 variables and 12 premises. Enable users to inspect all truth assignments, distinguish validity from consistency, find a counterexample and apply a proposed repair in one session. Provide guided Korean and English input with explicit confirmation. Publish the static website through Vercel and keep source code in GitHub.

## 4. Core User Scenario

A student enters the premises `P → Q` and `Q` and the conclusion `P`. The analyzer identifies affirming the consequent and shows `P = false, Q = true` as a counterexample. The student reviews `Q → P` as a hypothetical additional premise, confirms that it requires independent justification, and applies it. The analyzer reruns and returns a valid, consistent argument with zero counterexamples. The student inspects the truth table and reviews the inference pattern in the Logic Library.

**Revision history:** v1.0 was the pre-implementation specification; v1.1 and v1.2 align the specification with the verified local implementation. Optional scope changes are explicitly identified.

## 5. Feature List

Must-have items define the MVP. Should-have and Nice-to-have items extend it without blocking core delivery. Acceptance criteria describe observable behavior; status is based on the supplied code and local verification records.

| Feature | Priority | Acceptance criterion and local status |
| --- | --- | --- |
| Argument builder | Must-have | Add, edit and delete premises; enter a conclusion; reject malformed or oversized formulas. Implemented. |
| Truth table and SAT | Must-have | Enumerate every assignment, classify formulas, filter rows and paginate results. Implemented. |
| Validity and consistency | Must-have | Identify counterexamples and satisfiable premises independently; distinguish vacuous validity. Implemented. |
| Rebuttal and refinement | Must-have | Explain why a counterexample defeats the inference. Offer verified hypothetical additional premises; apply and reanalyze. Implemented. |
| Logic Library | Must-have | Explain connectives, satisfiability and inference rules; load worked examples. Implemented. |
| Pattern and redundancy checks | Should-have | Recognize six supported inference/fallacy patterns; identify individually removable premises in valid arguments. Implemented. |
| Formula equivalence | Should-have | Compare formulas under every assignment and identify disagreement. Implemented. |
| Argument visualization | Should-have | Separate premise-to-conclusion graph. Deferred; current input/result panels support the workflow. |
| Natural-language assistant | Nice-to-have | Translate supported Korean/English sentences into editable formulas; require user confirmation; explain results in prose. Limited implementation; semantic fact checking and unrestricted prose deferred. |

## 6. Page Structure

| Section | Purpose and interaction |
| --- | --- |
| Home | Introduce the service, demonstrate a worked argument, and provide a quick start. |
| Analyzer | Symbolic or guided sentence input, editable translation, confirmation, analysis, truth table, rebuttal and refinement. |
| Logic Library | Concept explanations, seven loadable examples and formula equivalence comparison. |

Navigation: persistent links connect Home, Analyzer and Logic Library. Main flow: enter → review → confirm → analyze → inspect results → apply a revision → reanalyze.

## 7. Technical Requirements

- **Architecture:** React, TypeScript, Vite, HTML and CSS. All logical analysis runs in the browser; editor drafts use local storage. No account, backend, database, external AI API or training dataset is required. Vercel serves the static build; GitHub hosts source code.
- **Formula engine:** Tokenize input into an abstract syntax tree for NOT, AND, OR, implication, biconditional and parentheses. Enumerate all `2^n` assignments for `n ≤ 10` (at most 1,024 rows). Accept up to 12 premises and 500 characters per formula. This is an exhaustive educational SAT checker, not an industrial SAT solver.
- **Decision rules:** Let Γ be the conjunction of premises and C the conclusion. Validity requires `Γ ∧ ¬C` to be unsatisfiable; consistency requires Γ to be satisfiable. Inconsistent premises produce vacuous validity under classical logic and must be clearly flagged.
- **Refinement:** Search literals and simple implications over existing variables. Retain H only when `Γ ∧ H` is satisfiable and `Γ ∧ H ∧ ¬C` is unsatisfiable. Exclude candidates equivalent to C or redundant with Γ; deduplicate equivalent candidates and prefer shorter expressions. Return up to six candidates; an empty result does not prove that no repair exists.
- **Guided translation:** Local rules support explicit connectives and negation in Korean and English (up to 4,000 characters). Normalize supported negative forms before variable assignment; flag ambiguous equivalence or negation for review. Require confirmation before applying formulas. Quantifiers, unrestricted prose and factual validation are outside scope.
- **Verification:** Vitest, Playwright and the TypeScript/Vite build. Acceptance includes correct valid/invalid cases, inconsistent premises, formula limits, counterexample accuracy, repair application and responsive navigation. Final local CLI records report 115 tests passed. On December 17, 2026, the public Vercel URL returned HTTP 200, its JavaScript and CSS assets returned HTTP 200, and the existing Playwright browser checks passed against that URL.

## 8. Design Requirements

Use off-white surfaces, navy text and teal accents; pair status colors with explicit labels. Display inputs and results side by side on desktop and stacked on smaller screens. Provide visible focus, keyboard-accessible controls, horizontal table scrolling and 32-row pagination. Explain Supports, Counterexample and rows where a premise is false. Keep mathematical feedback readable and distinguish formal repairs from factual evidence.

## 9. Milestones

| Milestone | Deliverable / status |
| --- | --- |
| M1 · Planning | Original PRD and acceptance criteria / complete |
| M2 · Prototype | Parser, truth assignments and formal analysis / complete |
| M3 · Implementation | Three sections, refinement and guided input / complete |
| M4 · Verification | Local tests, production build and README / complete |
| M5 · Publication | Source pushed to [GitHub](https://github.com/wlswlswls8675-design/Assignment-3-argument-lab); [Vercel site](https://assignment-3-argument-lab-wq2g.vercel.app/) publicly accessible; deployed-site Playwright checks passed / complete |

**Basis:** Original PRD v1.0, source archive, README, PRD compliance matrix, AI work log and final CLI verification transcript.
