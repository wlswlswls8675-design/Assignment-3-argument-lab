# Argument Lab: Evaluation Examples

This guide provides reproducible demonstrations for [the public Argument Lab site](https://assignment-3-argument-lab-wq2g.vercel.app/). It separates formal validity from the factual truth of any premise. The counts below were checked against the application's current parser and logic engine.

## Quick Start

1. Open the site and select **Analyzer**. For symbolic examples, enter each listed premise in a separate **Premise** field, add fields with **Add premise**, enter the **Conclusion**, and select **Analyze argument**. The **Overview**, **Truth table**, and **Refine argument** tabs show different parts of the same analysis.
2. For a prose example, paste the complete block into **일반 문장 입력** and select **문장 분석하기**. Review the proposed variable meanings and formulas under **해석 확인 및 수정**. Edit any formula that does not express the intended claim.
3. Select the confirmation checkbox and then **확인한 논리식으로 분석**. The confirmed formulas appear in the symbolic builder and the results below it. Reconfirm after changing a proposed interpretation.
4. In **Logic Library**, use **Different form. Same meaning?** for the formula comparison in Example 12.

In the counts below, a *satisfying assignment* makes every premise true. A *counterexample* makes every premise true and the conclusion false. “Truth assignments” counts all `2^n` settings of the variables, including settings that do not satisfy the premises.

## 1. Modus Ponens

**Feature:** Recognition of a valid conditional inference.

**Input** — copy each formula into its named symbolic field:

```text
Premise 1: P → Q
Premise 2: P
Conclusion: Q
```

**Expected symbolic representation:** `P → Q, P ∴ Q`; recognized pattern: **Modus Ponens**.

**Expected result:** Valid; consistent; 2 variables; 4 truth assignments; 1 satisfying assignment; 0 counterexamples.

**Why:** When `P` is true, the conditional requires `Q` to be true. There is no assignment in which both premises hold and `Q` is false.

## 2. Modus Tollens — Korean Prose

**Feature:** Korean negation normalization and recognition of a valid conditional inference.

**Input** — paste the entire block into the natural-language field:

```text
서버가 작동한다면, 웹사이트에 접속할 수 있다.
웹사이트에 접속할 수 없다.
따라서 서버가 작동하지 않는다.
```

**Expected symbolic representation:** `P = 서버가 작동한다`; `Q = 웹사이트에 접속할 수 있다`; premises `P → Q`, `¬Q`; conclusion `¬P`. Recognized pattern: **Modus Tollens**.

**Expected result after confirming the interpretation:** Valid; consistent; 2 variables; 4 truth assignments; 1 satisfying assignment; 0 counterexamples.

**Why:** The second premise negates the consequent `Q`, so the conditional excludes `P`. The positive and negative website statements use one variable with opposite polarity.

## 3. Affirming the Consequent

**Feature:** Detection of a formal fallacy and its counterexample.

```text
Premise 1: P → Q
Premise 2: Q
Conclusion: P
```

**Expected symbolic representation:** `P → Q, Q ∴ P`; recognized fallacy: **Affirming the Consequent**.

**Expected result:** Invalid; consistent; 2 variables; 4 truth assignments; 2 satisfying assignments; 1 counterexample.

**Why:** `P = false, Q = true` satisfies both premises but falsifies the conclusion. A true consequent does not establish its antecedent.

## 4. Denying the Antecedent

**Feature:** Detection of a second conditional fallacy.

```text
Premise 1: P → Q
Premise 2: ¬P
Conclusion: ¬Q
```

**Expected symbolic representation:** `P → Q, ¬P ∴ ¬Q`; recognized fallacy: **Denying the Antecedent**.

**Expected result:** Invalid; consistent; 2 variables; 4 truth assignments; 2 satisfying assignments; 1 counterexample.

**Why:** `P = false, Q = true` satisfies both premises while making `¬Q` false. The conditional places no such restriction on `Q` when `P` is false.

## 5. Hypothetical Syllogism

**Feature:** Recognition of a valid chain of implications.

```text
Premise 1: P → Q
Premise 2: Q → R
Conclusion: P → R
```

**Expected symbolic representation:** `P → Q, Q → R ∴ P → R`; recognized pattern: **Hypothetical Syllogism**.

**Expected result:** Valid; consistent; 3 variables; 8 truth assignments; 4 satisfying assignments; 0 counterexamples.

**Why:** Whenever `P` holds, the first premise gives `Q` and the second gives `R`; therefore `P → R` holds.

## 6. Disjunctive Syllogism

**Feature:** Recognition of a valid inference from an inclusive disjunction.

```text
Premise 1: P ∨ Q
Premise 2: ¬P
Conclusion: Q
```

**Expected symbolic representation:** `P ∨ Q, ¬P ∴ Q`; recognized pattern: **Disjunctive Syllogism**.

**Expected result:** Valid; consistent; 2 variables; 4 truth assignments; 1 satisfying assignment; 0 counterexamples.

**Why:** At least one disjunct must be true. Once `P` is ruled out, `Q` must hold.

## 7. Inconsistent Premises

**Feature:** Separate consistency warning and classical vacuous validity.

```text
Premise 1: P
Premise 2: ¬P
Conclusion: Q
```

**Expected symbolic representation:** `P, ¬P ∴ Q`; no named inference pattern.

**Expected result:** Formally valid *vacuously*; inconsistent; 2 variables; 4 truth assignments; 0 satisfying assignments; 0 counterexamples. The interface displays **Vacuously valid** and an inconsistency warning.

**Why:** No assignment makes `P` and `¬P` true together. The absence of a counterexample therefore offers no factual support for `Q`.

## 8. Argument Refinement

**Feature:** Apply a suggested additional premise and reanalyze the revised argument.

**Initial input:**

```text
Premise 1: P → Q
Premise 2: Q
Conclusion: P
```

**Initial symbolic representation and result:** `P → Q, Q ∴ P`; invalid; consistent; 2 variables; 4 truth assignments; 2 satisfying assignments; 1 counterexample. The engine offers `Q → P` as a candidate.

Open **Refine argument** and select **Apply & reanalyze** on the `Q → P` suggestion. The builder gains a third premise:

```text
Premise 1: P → Q
Premise 2: Q
Premise 3: Q → P
Conclusion: P
```

**Revised symbolic representation and result:** `P → Q, Q, Q → P ∴ P`; valid; consistent; 2 variables; 4 truth assignments; 1 satisfying assignment; 0 counterexamples. The revised argument does not receive a two-premise pattern label.

**Why:** The added conditional rules out the original counterexample (`P = false, Q = true`) while leaving `P = true, Q = true` available. This is a *formal* repair only: `Q → P` requires independent justification before it can improve a real-world argument's credibility.

## 9. Redundant Premise Detection

**Feature:** Identify a premise that can be removed without changing validity.

```text
Premise 1: P
Premise 2: P → Q
Premise 3: R
Conclusion: Q
```

**Expected symbolic representation:** `P, P → Q, R ∴ Q`; **Premise 3 (`R`)** is marked redundant.

**Expected result:** Valid; consistent; 3 variables; 8 truth assignments; 1 satisfying assignment; 0 counterexamples. No named two-premise pattern is displayed for this three-premise input.

**Why:** The first two premises already establish `Q`. Removing `R` preserves validity, although it changes which assignments satisfy the full set of premises.

## 10. English Natural-Language Input

**Feature:** Guided English translation followed by user confirmation.

```text
If it rains, the ground is wet.
It rains.
Therefore the ground is wet.
```

**Expected symbolic representation:** `P = it rains`; `Q = the ground is wet`; premises `P → Q`, `P`; conclusion `Q`.

**Expected result after confirming the interpretation:** Valid; consistent; 2 variables; 4 truth assignments; 1 satisfying assignment; 0 counterexamples. Recognized pattern: **Modus Ponens**.

**Why:** The second premise affirms the antecedent of the first, so the consequent follows. The user must review the proposed English interpretation before applying it.

## 11. Natural-Language Parser Limitation and Manual Correction

**Feature:** Review a conservative Korean translation and correct a semantically related conclusion.

**Input** — paste exactly as written:

```text
비가 오면 땅이 젖는다.
비가 온다.
땅은 젖어있을 것이다.
```

**Initial proposed symbolic representation:** `P = 비가 온다`; `Q = 땅이 젖는다`; `R = 땅은 젖어있을 것이다`; premises `P → Q`, `P`; conclusion `R`. The parser uses the final sentence as the proposed conclusion because there is no explicit conclusion marker.

**Initial expected result:** Invalid; consistent; 3 variables; 8 truth assignments; 2 satisfying assignments; 1 counterexample. No named inference pattern is assigned.

**Why the correction is needed:** The rule-based parser does not automatically equate `땅이 젖는다` with `땅은 젖어있을 것이다`. Their subject marking, aspect, and tense differ, so assuming equivalence without the user's judgment could change the intended meaning. In the review area, if these sentences are intended to express the same proposition for this exercise, replace the **converted conclusion** `R` with `Q`, confirm the interpretation, and analyze again.

**Corrected symbolic representation and result:** `P → Q, P ∴ Q`; valid; consistent; 2 variables used by the formulas; 4 truth assignments; 1 satisfying assignment; 0 counterexamples. The recognized pattern becomes **Modus Ponens**. The review panel may still list the unused draft meaning for `R`; the analysis counts variables in the confirmed formulas.

## 12. Formula Equivalence Comparison

**Feature:** Compare two formulas across every truth assignment in **Logic Library**.

```text
Formula A: P → Q
Formula B: ¬P ∨ Q
```

**Expected symbolic representation:** `P → Q` and `¬P ∨ Q` are logically equivalent.

**Expected result:** 2 variables; 4 truth assignments; 0 differing assignments. Argument validity, premise consistency, satisfying-premise assignments, and counterexamples do not apply because this tool compares formulas rather than evaluating a premise–conclusion argument.

**Why:** A conditional is false only when `P` is true and `Q` is false; `¬P ∨ Q` has the same truth value in every row.
