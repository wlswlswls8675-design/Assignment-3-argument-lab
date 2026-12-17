import { describe, expect, it } from 'vitest';
import { naturalExample, translateArgument } from './naturalLanguage';
import { proseFeedback } from './proseFeedback';

describe('prose reasoning', () => {
  it('writes a counterargument and conditional improvement for an invalid inference', () => {
    const feedback = proseFeedback(translateArgument(naturalExample));
    expect(feedback.analysis.valid).toBe(false);
    expect(feedback.rebuttal).toContain('‘땅이 젖는다’라는 명제가 참이어도');
    expect(feedback.rebuttal).toContain('결론은 거짓');
    expect(feedback.rebuttal).not.toContain(' = ');
    expect(feedback.improvement).toContain('가정');
    expect(feedback.improvement).toContain('근거');
  });
  it('asks for evidence rather than inventing factual objections to a valid argument', () => {
    const feedback = proseFeedback(translateArgument('비가 오면 땅이 젖는다. 비가 온다. 따라서 땅이 젖는다.'));
    expect(feedback.analysis.valid).toBe(true);
    expect(feedback.rebuttal).toContain('근거');
    expect(feedback.addedAssumption).toBeNull();
  });
  it('does not propose another premise for inconsistent premises', () => {
    const feedback = proseFeedback(translateArgument('비가 온다. 비가 오지 않는다. 따라서 땅이 젖는다.'));
    expect(feedback.analysis.consistent).toBe(false);
    expect(feedback.improvement).toContain('충돌');
  });
  it('focuses on the essential counterexample when unrelated propositions occur', () => {
    const feedback = proseFeedback(translateArgument('비가 오면 땅이 젖는다. 땅이 젖는다. 바람이 분다. 따라서 비가 온다.'));
    expect(feedback.rebuttal).toContain('땅이 젖는다');
    expect(feedback.rebuttal).not.toContain('바람이 분다');
  });
  it.each([
    ['비가 오면 땅이 젖는다. 비가 온다. 따라서 땅이 젖는다.', '전건긍정 (Modus Ponens)'],
    ['비가 오면 땅이 젖는다. 땅이 젖지 않는다. 따라서 비가 오지 않는다.', '후건부정 (Modus Tollens)'],
    ['비가 오면 땅이 젖는다. 땅이 젖는다. 따라서 비가 온다.', '후건긍정의 오류 (Affirming the Consequent)'],
    ['비가 오면 땅이 젖는다. 비가 오지 않는다. 따라서 땅이 젖지 않는다.', '전건부정의 오류 (Denying the Antecedent)'],
  ])('provides a bilingual label only for a recognized pattern: %s', (input, label) => {
    expect(proseFeedback(translateArgument(input)).patternLabel).toBe(label);
  });
  it('does not invent a named pattern for an unrecognized inference', () => {
    expect(proseFeedback(translateArgument('비가 온다. 바람이 분다. 따라서 땅이 젖는다.')).patternLabel).toBeNull();
  });
  it('uses antecedent and consequent language without causal terminology', () => {
    const feedback = proseFeedback(translateArgument(naturalExample));
    expect(feedback.rebuttal).toContain('후건');
    expect(feedback.rebuttal).toContain('전건');
    expect(feedback.rebuttal).not.toMatch(/원인|결과/);
    expect(feedback.improvement).toContain('형식적 수정 제안');
  });
});
