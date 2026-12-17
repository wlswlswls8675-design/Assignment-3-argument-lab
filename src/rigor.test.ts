import { describe, expect, it } from 'vitest';
import { analyze, compareFormulas, evaluate, parse } from './logic';
import { translateArgument } from './naturalLanguage';

const patterns = [
  { name: 'Modus Ponens', premises: ['P → Q', 'P'], conclusion: 'Q', valid: true },
  { name: 'Modus Tollens', premises: ['P → Q', '¬Q'], conclusion: '¬P', valid: true },
  { name: 'Hypothetical Syllogism', premises: ['P → Q', 'Q → R'], conclusion: 'P → R', valid: true },
  { name: 'Disjunctive Syllogism', premises: ['P ∨ Q', '¬P'], conclusion: 'Q', valid: true },
  { name: 'Disjunctive Syllogism', premises: ['P ∨ Q', '¬Q'], conclusion: 'P', valid: true },
  { name: 'Affirming the Consequent', premises: ['P → Q', 'Q'], conclusion: 'P', valid: false },
  { name: 'Denying the Antecedent', premises: ['P → Q', '¬P'], conclusion: '¬Q', valid: false },
] as const;

describe('named inference patterns', () => {
  it.each(patterns)('$name has the correct classification and explanation', item => {
    const result = analyze([...item.premises], item.conclusion);
    expect(result.valid).toBe(item.valid);
    expect(result.consistent).toBe(true);
    expect(result.pattern?.name).toBe(item.name);
    expect(result.pattern?.valid).toBe(item.valid);
    expect(result.pattern?.explanation.length).toBeGreaterThan(30);
    for (const row of result.counterexamples) {
      expect(row.premises.every(Boolean)).toBe(true);
      expect(row.conclusion).toBe(false);
    }
  });
  it('does not attach a named fallacy to an unrelated invalid argument', () => {
    const result = analyze(['P → Q', 'R'], 'P');
    expect(result.valid).toBe(false);
    expect(result.pattern).toBeNull();
    expect(result.fallacy).toBeNull();
  });
  it('does not mislabel a pattern when extra premises change the argument', () => {
    const result = analyze(['P → Q', 'Q', 'Q → P'], 'P');
    expect(result.valid).toBe(true);
    expect(result.pattern).toBeNull();
  });
});

describe('exhaustive results agree', () => {
  it.each([
    [['P → Q', 'P'], 'Q'], [['P → Q', 'Q'], 'P'], [['P', '¬P'], 'Q'],
    [['P ∨ Q', '¬P'], 'Q'], [['P → Q', 'Q → R'], 'P → R'], [[], 'P ∨ ¬P'], [[], 'P ∧ ¬P'],
  ] as [string[], string][])('checks truth-table rows and SAT for %j therefore %s', (premises, conclusion) => {
    const result = analyze(premises, conclusion);
    const premiseNodes = premises.map(parse), conclusionNode = parse(conclusion);
    expect(result.rows).toHaveLength(2 ** result.variables.length);
    expect(result.satisfying).toBe(result.rows.filter(row => row.satisfies).length);
    expect(result.consistent).toBe(result.rows.some(row => row.satisfies));
    expect(result.valid).toBe(!result.rows.some(row => row.satisfies && !row.conclusion));
    expect(result.counterexamples).toEqual(result.rows.filter(row => row.satisfies && !row.conclusion));
    for (const row of result.rows) {
      expect(row.premises).toEqual(premiseNodes.map(node => evaluate(node, row.assignment)));
      expect(row.conclusion).toBe(evaluate(conclusionNode, row.assignment));
    }
  });
  it('distinguishes tautology, contradiction, contingent, and satisfiability', () => {
    const result = analyze(['P ∨ ¬P', 'P ∧ ¬P', 'P'], 'Q');
    expect(result.classifications).toEqual(['Tautology', 'Contradiction', 'Contingent', 'Contingent']);
    expect(result.consistent).toBe(false);
    expect(result.valid).toBe(true);
    expect(result.pattern).toBeNull();
  });
  it('detects equivalence and a redundant premise', () => {
    expect(compareFormulas('P → Q', '¬P ∨ Q').equivalent).toBe(true);
    expect(analyze(['P', 'P → Q', 'R'], 'Q').redundant).toEqual([2]);
  });
  it('keeps refinements noncircular, consistent, and valid', () => {
    const original = analyze(['P → Q', 'Q'], 'P');
    expect(original.suggestions.some(s => s.formula === 'Q → P')).toBe(true);
    for (const suggestion of original.suggestions) {
      expect(compareFormulas(suggestion.formula, 'P').equivalent).toBe(false);
      const revised = analyze(['P → Q', 'Q', suggestion.formula], 'P');
      expect(revised.consistent).toBe(true);
      expect(revised.valid).toBe(true);
      expect(revised.satisfying).toBe(suggestion.models);
    }
  });
  it('rejects malformed, empty, and oversized inputs', () => {
    expect(() => analyze(['P →'], 'Q')).toThrow();
    expect(() => analyze([], '')).toThrow();
    expect(() => analyze(['A | B | C | D | E | F | G | H | I | J'], 'K')).toThrow(/10/);
    expect(analyze(['A | B | C | D | E | F | G | H | I | J'], 'A').rows).toHaveLength(1024);
  });
  it('parses Korean and English examples into the same formal result', () => {
    const korean = translateArgument('비가 오면 땅이 젖는다. 땅이 젖는다. 따라서 비가 온다.');
    const english = translateArgument('If it rains, the ground is wet. The ground is wet. Therefore it rains.');
    for (const translation of [korean, english]) {
      const result = analyze(translation.premises.map(p => p.formula), translation.conclusion.formula);
      expect(result.pattern?.name).toBe('Affirming the Consequent');
      expect(result.counterexamples).toHaveLength(1);
    }
  });
});
