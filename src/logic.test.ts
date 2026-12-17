import { describe, expect, it } from 'vitest';
import { analyze, compareFormulas, evaluate, parse } from './logic';

describe('formula parser and evaluation', () => {
  it.each(['P -> Q', 'P → Q', 'P => Q'])('supports implication alias %s', formula => {
    expect(evaluate(parse(formula), { P: true, Q: false })).toBe(false);
    expect(evaluate(parse(formula), { P: false, Q: true })).toBe(true);
  });
  it.each(['!(P & Q)', 'NOT (P AND Q)', '¬(P ∧ Q)', '~(P && Q)'])('supports negation and conjunction: %s', formula => {
    expect(evaluate(parse(formula), { P: true, Q: true })).toBe(false);
  });
  it.each(['P <-> Q', 'P ↔ Q', 'P <=> Q', 'P IFF Q'])('supports biconditional: %s', formula => {
    expect(evaluate(parse(formula), { P: false, Q: false })).toBe(true);
    expect(evaluate(parse(formula), { P: true, Q: false })).toBe(false);
  });
  it('respects precedence and right-associative implication', () => {
    expect(compareFormulas('P | Q & R', 'P | (Q & R)').equivalent).toBe(true);
    expect(compareFormulas('P -> Q -> R', 'P -> (Q -> R)').equivalent).toBe(true);
    expect(compareFormulas('P -> Q -> R', '(P -> Q) -> R').equivalent).toBe(false);
  });
  it.each(['', 'P Q', 'P ->', '(P & Q', 'P)', 'P $ Q', '&P', 'P → → Q', '()'])('rejects malformed formula %s', formula => expect(() => parse(formula)).toThrow());
  it('rejects oversized formulas without overflowing the stack', () => expect(() => parse('!'.repeat(501) + 'P')).toThrow(/500/));
  it('handles named, case-insensitive variables', () => expect(analyze(['rain -> wet', 'RAIN'], 'wet').valid).toBe(true));
});

describe('PRD acceptance scenarios', () => {
  it('recognizes modus ponens as valid and consistent', () => {
    const result = analyze(['P -> Q', 'P'], 'Q');
    expect(result.valid).toBe(true); expect(result.consistent).toBe(true);
    expect(result.counterexamples).toHaveLength(0); expect(result.satisfying).toBe(1);
  });
  it('shows the precise counterexample for affirming the consequent', () => {
    const result = analyze(['P -> Q', 'Q'], 'P');
    expect(result.valid).toBe(false); expect(result.fallacy).toBe('Affirming the consequent');
    expect(result.counterexamples).toHaveLength(1);
    expect(result.counterexamples[0].assignment).toEqual({ P: false, Q: true });
    expect(result.suggestions.some(s => s.formula === 'Q → P')).toBe(true);
    expect(result.suggestions.some(s => s.formula === 'P')).toBe(false);
  });
  it('applies the suggested premise and reanalyzes as valid and consistent', () => {
    const result = analyze(['P -> Q', 'Q', 'Q -> P'], 'P');
    expect(result.valid).toBe(true); expect(result.consistent).toBe(true);
  });
  it('separately flags inconsistent premises and vacuous validity', () => {
    const result = analyze(['P', '¬P'], 'Q');
    expect(result.valid).toBe(true); expect(result.consistent).toBe(false);
    expect(result.satisfying).toBe(0); expect(result.suggestions).toHaveLength(0);
  });
  it('classifies tautology, contradiction, and contingent formulas', () => {
    expect(analyze([], 'P ∨ ¬P').classifications).toEqual(['Tautology']);
    expect(analyze([], 'P ∧ ¬P').classifications).toEqual(['Contradiction']);
    expect(analyze([], 'P').classifications).toEqual(['Contingent']);
  });
  it('accepts ten variables and enumerates all 1024 cases', () => {
    const result = analyze(['A | B | C | D | E | F | G | H | I | J'], 'A');
    expect(result.variables).toHaveLength(10); expect(result.rows).toHaveLength(1024);
  });
  it('rejects eleven variables and excessive premises', () => {
    expect(() => analyze(['A | B | C | D | E | F | G | H | I | J'], 'K')).toThrow(/10 distinct/);
    expect(() => analyze(Array(13).fill('P'), 'P')).toThrow(/12 premises/);
  });
  it('identifies denying the antecedent', () => expect(analyze(['P → Q', '¬P'], '¬Q').fallacy).toBe('Denying the antecedent'));
  it('checks validity-preserving redundancy individually', () => {
    expect(analyze(['P', 'P → Q', 'R'], 'Q').redundant).toEqual([2]);
    expect(analyze(['P', 'P'], 'P').redundant).toEqual([0, 1]);
  });
  it('returns no candidates if the conclusion is contradictory', () => expect(analyze(['Q'], 'P ∧ ¬P').suggestions).toHaveLength(0));
  it('returns only consistent, nonredundant, nonequivalent repairs', () => {
    for (const [premises, conclusion] of [[['P → Q', 'Q'], 'P'], [['P ∨ Q'], 'P ∧ Q'], [['P → Q', '¬P'], '¬Q']] as [string[], string][]) {
      const original = analyze(premises, conclusion);
      for (const candidate of original.suggestions) {
        const revised = analyze([...premises, candidate.formula], conclusion);
        expect(revised.valid).toBe(true); expect(revised.consistent).toBe(true);
        expect(compareFormulas(candidate.formula, conclusion).equivalent).toBe(false);
        expect(original.rows.some(row => row.satisfies && !evaluate(parse(candidate.formula), row.assignment))).toBe(true);
      }
    }
  });
  it('checks formula equivalence and supplies a difference', () => {
    expect(compareFormulas('P → Q', '¬P ∨ Q').equivalent).toBe(true);
    const result = compareFormulas('P → Q', 'Q → P');
    expect(result.equivalent).toBe(false); expect(result.differences).toHaveLength(2);
  });
});
