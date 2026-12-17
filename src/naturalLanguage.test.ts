import { describe, expect, it } from 'vitest';
import { naturalExample, translateArgument } from './naturalLanguage';
import { analyze, compareFormulas } from './logic';

describe('natural language suggestions', () => {
  it('translates the Korean rain example and exposes its fallacy', () => {
    const result = translateArgument(naturalExample);
    expect(result.variables).toEqual([{ symbol: 'P', meaning: '비가 온다' }, { symbol: 'Q', meaning: '땅이 젖는다' }]);
    expect(result.premises.map(p => p.formula)).toEqual(['P → Q', 'Q']);
    expect(result.conclusion.formula).toBe('P');
    expect(analyze(result.premises.map(p => p.formula), result.conclusion.formula).fallacy).toBe('Affirming the consequent');
  });
  it('supports paragraph input and Korean modus ponens', () => {
    const result = translateArgument('공부하면 합격한다. 공부한다. 따라서 합격한다.');
    expect(result.variables).toHaveLength(2);
    expect(analyze(result.premises.map(p => p.formula), result.conclusion.formula).valid).toBe(true);
  });
  it('normalizes Korean negation consistently', () => {
    const result = translateArgument('비가 오면 땅이 젖는다. 땅이 젖지 않는다. 따라서 비가 오지 않는다.');
    expect(result.premises[1].formula).toBe('¬Q'); expect(result.conclusion.formula).toBe('¬P');
    expect(analyze(result.premises.map(p => p.formula), result.conclusion.formula).valid).toBe(true);
  });
  it('parses the exact server Modus Tollens report with one shared ability proposition', () => {
    const result = translateArgument('서버가 작동한다면, 웹사이트에 접속할 수 있다.\n웹사이트에 접속할 수 없다.\n따라서 서버가 작동하지 않는다.');
    expect(result.variables).toEqual([
      { symbol: 'P', meaning: '서버가 작동한다' },
      { symbol: 'Q', meaning: '웹사이트에 접속할 수 있다' },
    ]);
    expect(result.premises.map(line => line.formula)).toEqual(['P → Q', '¬Q']);
    expect(result.conclusion.formula).toBe('¬P');
    expect(result.equivalenceSuggestions).toEqual([]);
    expect(result.negationSuggestions).toEqual([]);
    const analysis = analyze(result.premises.map(line => line.formula), result.conclusion.formula);
    expect(analysis.valid).toBe(true);
    expect(analysis.pattern?.name).toBe('Modus Tollens');
    expect(analysis.variables).toEqual(['P', 'Q']);
    expect(analysis.rows).toHaveLength(4);
    expect(analysis.satisfying).toBe(1);
    expect(analysis.counterexamples).toHaveLength(0);
  });
  it.each([
    '학생이 도서관에 갈 수 있다. 따라서 학생이 도서관에 갈 수 없다.',
    '기계가 계산할 수 있다. 따라서 기계가 계산할 수 없다.',
    '선수가 뛸 수 없다. 따라서 선수가 뛸 수 있다.',
  ])('uses one variable with opposite polarity for ability statements: %s', input => {
    const result = translateArgument(input);
    expect(result.variables).toHaveLength(1);
    expect([result.premises[0].formula, result.conclusion.formula].sort()).toEqual(['P', '¬P'].sort());
    expect(result.equivalenceSuggestions).toHaveLength(0);
  });
  it.each([
    ['서버가 작동한다', '서버가 작동하지 않는다'],
    ['생명이 존재한다', '생명이 존재하지 않는다'],
    ['가격이 증가한다', '가격이 증가하지 않는다'],
    ['진술이 참이다', '진술이 참이 아니다'],
  ])('normalizes explicit negative of %s', (positive, negative) => {
    const result = translateArgument(`${positive}. 따라서 ${negative}.`);
    expect(result.variables).toHaveLength(1);
    expect(result.premises[0].formula).toBe('P');
    expect(result.conclusion.formula).toBe('¬P');
  });
  it('keeps ambiguous lexical opposites separate and offers negation confirmation only', () => {
    const result = translateArgument('사용이 가능하다. 따라서 사용이 불가능하다.');
    expect(result.variables).toHaveLength(2);
    expect(result.conclusion.formula).toBe('Q');
    expect(result.equivalenceSuggestions).toHaveLength(0);
    expect(result.negationSuggestions).toEqual([expect.objectContaining({ positive: 'P', negative: 'Q' })]);
  });
  it('does not treat arbitrary 없다 or 불 as automatic negation and rejects unsupported 못', () => {
    const result = translateArgument('돈이 없다. 식량이 부족하다. 따라서 돈이 없다.');
    expect(result.variables).toHaveLength(2);
    expect(result.premises[0].formula).toBe('P');
    expect(result.conclusion.formula).toBe('P');
    expect(() => translateArgument('돈이 있다. 따라서 돈이 못 모인다.')).toThrow(/확정할 수 없습니다/);
    expect(() => translateArgument('방 안 물이 있다. 따라서 물이 있다.')).toThrow(/확정할 수 없습니다/);
  });
  it('understands Korean noun predicates and their negations', () => {
    const result = translateArgument('철수는 학생이면 철수는 사람이다. 철수는 학생이다. 따라서 철수는 사람이 아니다.');
    expect(result.variables).toHaveLength(2); expect(result.conclusion.formula).toBe('¬Q');
  });
  it('supports short Korean negation', () => {
    const result = translateArgument('비가 온다. 따라서 비가 안 온다.');
    expect(result.conclusion.formula).toBe('¬P');
  });
  it('translates an explicit Korean conjunction', () => {
    const result = translateArgument('비가 온다 그리고 바람이 분다. 따라서 비가 온다.');
    expect(result.premises[0].formula).toBe('P ∧ Q');
  });
  it('translates attached conjunction endings', () => {
    const result = translateArgument('비가 오고 땅이 젖는다. 따라서 비가 온다.');
    expect(result.premises[0].formula).toBe('P ∧ Q'); expect(result.conclusion.formula).toBe('P');
  });
  it('labels inclusive disjunction', () => {
    const result = translateArgument('비가 온다 또는 눈이 온다. 따라서 비가 온다.');
    expect(result.premises[0].formula).toBe('P ∨ Q');
    expect(result.warnings.some(w => w.includes('포괄적'))).toBe(true);
  });
  it.each(['If it rains, then the ground is wet. It rains. Therefore the ground is wet.', 'If it rains, the ground is wet. It rains. Therefore the ground is wet.', 'The ground is wet if it rains. It rains. Therefore the ground is wet.'])('translates English conditional direction: %s', input => {
    const result = translateArgument(input);
    expect(result.variables).toHaveLength(2);
    expect(analyze(result.premises.map(p => p.formula), result.conclusion.formula).valid).toBe(true);
  });
  it('handles English negative verbs and contractions', () => {
    const result = translateArgument("If it rains, the ground is wet. The ground isn't wet. Therefore it doesn't rain.");
    expect(result.premises[1].formula).toBe('¬Q'); expect(result.conclusion.formula).toBe('¬P');
  });
  it('preserves only-if direction', () => {
    const result = translateArgument('I pass only if I study. I pass. Therefore I study.');
    expect(result.premises[0].formula).toBe('P → Q');
  });
  it('handles biconditionals before conjunctions', () => {
    const result = translateArgument('It rains if and only if it pours. It rains. Therefore it pours.');
    expect(result.premises[0].formula).toBe('P ↔ Q');
  });
  it('groups conjunction inside a conditional consequence', () => {
    const result = translateArgument('If it rains, the ground is wet and the sky is dark. It rains. Therefore the sky is dark.');
    expect(compareFormulas(result.premises[0].formula, 'P → (Q ∧ R)').equivalent).toBe(true);
  });
  it('marks inferred conclusions and does not silently unify tense', () => {
    const result = translateArgument('비가 오면 땅이 젖는다. 땅이 젖었다. 비가 온다.');
    expect(result.variables).toHaveLength(3);
    expect(result.warnings.some(w => w.includes('마지막'))).toBe(true);
    expect(result.warnings.some(w => w.includes('과거형'))).toBe(true);
  });
  it('supports explicit premise and conclusion labels', () => {
    const result = translateArgument('전제 1: 비가 온다. 결론: 비가 온다.');
    expect(result.premises[0].formula).toBe('P'); expect(result.conclusion.formula).toBe('P');
  });
  it.each(['따라서', '그러므로', '결론적으로'])('recognizes %s as a conclusion marker', marker => {
    const result = translateArgument(`비가 오면 땅이 젖는다. 비가 온다. ${marker} 땅이 젖는다.`);
    expect(result.variables).toHaveLength(2);
    expect(result.conclusion.formula).toBe('Q');
  });
  it('treats reporting language as one proposition and preserves past tense', () => {
    const result = translateArgument('조건을 갖추었다. 따라서 조건을 갖추었다고 보아야 한다.');
    expect(result.variables).toEqual([{ symbol: 'P', meaning: '조건을 갖추었다' }]);
    expect(result.conclusion.formula).toBe('P');
    expect(JSON.stringify(result)).not.toContain('갖추었다다');
  });
  it('suggests similar tense variants without silently merging them', () => {
    const result = translateArgument('조건을 갖추었다. 따라서 조건을 갖춘다.');
    expect(result.variables).toHaveLength(2);
    expect(result.equivalenceSuggestions).toEqual(expect.arrayContaining([expect.objectContaining({ left: 'P', right: 'Q' })]));
  });
  it.each([
    ['비가 오면 땅이 젖는다. 비가 온다. 따라서 땅이 젖는다.', true, null],
    ['비가 오면 땅이 젖는다. 땅이 젖지 않는다. 따라서 비가 오지 않는다.', true, null],
    ['비가 오면 땅이 젖는다. 땅이 젖는다. 따라서 비가 온다.', false, 'Affirming the consequent'],
    ['비가 오면 땅이 젖는다. 비가 오지 않는다. 따라서 땅이 젖지 않는다.', false, 'Denying the antecedent'],
    ['If it rains, the ground is wet. It rains. Therefore the ground is wet.', true, null],
    ["If it rains, the ground is wet. The ground isn't wet. Therefore it doesn't rain.", true, null],
    ['If it rains, the ground is wet. The ground is wet. Therefore it rains.', false, 'Affirming the consequent'],
    ["If it rains, the ground is wet. It doesn't rain. Therefore the ground isn't wet.", false, 'Denying the antecedent'],
  ] as const)('preserves inference pattern in %s', (input, valid, fallacy) => {
    const result = translateArgument(input);
    const analysis = analyze(result.premises.map(p => p.formula), result.conclusion.formula);
    expect(analysis.valid).toBe(valid);
    expect(analysis.fallacy).toBe(fallacy);
  });
  it.each(['비가 온다. 따라서 비가 온다. 그러므로 비가 온다.', 'If it rains the ground is wet. Therefore it rains.', 'A and B or C. Therefore A.', '모든 사람은 죽는다. 따라서 소크라테스는 죽는다.', 'All humans are mortal. Therefore Socrates is mortal.', '비가 올 때만 땅이 젖는다. 따라서 비가 온다.', '비가 오거나 눈이 온다. 따라서 비가 온다.', '비가 온다? 따라서 땅이 젖는다.'])('rejects unsupported or ambiguous constructions: %s', input => expect(() => translateArgument(input)).toThrow());
  it('enforces input limits', () => {
    expect(() => translateArgument('')).toThrow();
    expect(() => translateArgument('One sentence')).toThrow();
    expect(() => translateArgument('A'.repeat(4001))).toThrow(/4,000/);
    expect(() => translateArgument(Array.from({ length: 12 }, (_, i) => `Statement ${i}`).join('. '))).toThrow(/10개/);
    expect(() => translateArgument(Array(14).fill('비가 온다').join('. '))).toThrow(/12개/);
  });
});
