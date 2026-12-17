import { analyze, parse, type Analysis, type Node } from './logic';
import type { Translation } from './naturalLanguage';

export type ProseFeedback = { analysis: Analysis; patternLabel: string | null; verdict: string; rebuttal: string; improvement: string; addedAssumption: string | null };

const koreanPatternNames: Record<string, string> = {
  'Modus Ponens': '전건긍정', 'Modus Tollens': '후건부정',
  'Hypothetical Syllogism': '가언삼단논법', 'Disjunctive Syllogism': '선언삼단논법',
  'Affirming the Consequent': '후건긍정의 오류', 'Denying the Antecedent': '전건부정의 오류',
};

export function proseFeedback(translation: Translation, confirmedAnalysis?: Analysis): ProseFeedback {
  const analysis = confirmedAnalysis ?? analyze(translation.premises.map(p => p.formula), translation.conclusion.formula);
  const patternLabel = analysis.pattern ? `${koreanPatternNames[analysis.pattern.name]} (${analysis.pattern.name})` : null;
  const meanings = Object.fromEntries(translation.variables.map(v => [v.symbol, v.meaning]));
  const prose = (node: Node): string => {
    if (node.kind === 'variable') return meanings[node.name] || node.name;
    if (node.kind === 'not') return `‘${prose(node.child)}’라는 명제가 성립하지 않는다`;
    const left = prose(node.left), right = prose(node.right);
    if (node.kind === 'implies') return `‘${left}’가 참이면 ‘${right}’도 참이다`;
    if (node.kind === 'iff') return `${left}와 ${right}가 서로 필요충분조건이다`;
    return `${left}${node.kind === 'and' ? ' 그리고 ' : ' 또는 '}${right}`;
  };
  const conclusion = prose(parse(translation.conclusion.formula));
  const premiseText = translation.premises.map(p => prose(parse(p.formula)));
  const opening = premiseText.length ? `전제: ${premiseText.join('; ')}.` : '입력한 전제가 없다.';
  if (!analysis.consistent) return {
    analysis, patternLabel, verdict: '전제들이 동시에 참일 수 없습니다. 따라서 이 논증의 형식적 타당성은 전제의 충돌에서 나오는 공허한 결과입니다.',
    rebuttal: `전제들이 서로 충돌해 모두 참인 경우가 없다. 따라서 현재 논증은 결론을 뒷받침하는 일관된 출발점을 제시하지 못한다. 충돌하는 전제의 근거를 먼저 검토해야 한다.`,
    improvement: '충돌하는 전제를 검토하고 근거가 약한 전제를 수정하거나 제거하세요. 그 뒤 다시 분석하면 결론이 실제로 따라오는지 확인할 수 있습니다.', addedAssumption: null,
  };
  if (analysis.valid) return {
    analysis, patternLabel, verdict: '이 해석대로라면 전제가 모두 참인 모든 경우에 결론도 참입니다. 형식적으로 타당합니다.',
    rebuttal: `형식적 연결은 성립하지만 전제의 사실 여부는 별개의 문제다. 각 전제를 뒷받침하는 독립적인 근거와 변수 해석을 확인해야 결론을 현실에 적용할 수 있다.`,
    improvement: `${opening} 이 전제들로부터 결론(${conclusion})이 형식적으로 따라온다. 더 설득력 있는 논증이 되려면 각 전제에 독립적인 근거를 덧붙여야 한다.`, addedAssumption: null,
  };
  const counterexample = analysis.counterexamples[0];
  const nodeVariables = (root: Node): string[] => {
    if (root.kind === 'variable') return [root.name];
    if (root.kind === 'not') return nodeVariables(root.child);
    return [...new Set([...nodeVariables(root.left), ...nodeVariables(root.right)])];
  };
  const conclusionVariables = new Set(nodeVariables(parse(translation.conclusion.formula)));
  const relevant = new Set(conclusionVariables);
  const premiseVariables = translation.premises.map(p => nodeVariables(parse(p.formula)));
  let changed = true;
  while (changed) {
    changed = false;
    for (const group of premiseVariables) if (group.some(v => relevant.has(v))) for (const variable of group) if (!relevant.has(variable)) { relevant.add(variable); changed = true; }
  }
  const supporting = analysis.variables.filter(v => relevant.has(v) && !conclusionVariables.has(v) && counterexample.assignment[v]).slice(0, 2);
  const essentialCase = supporting.length
    ? `${supporting.map(v => `‘${meanings[v] || v}’라는 명제가 참`).join('이고 ')}이어도 결론은 성립하지 않을 수 있다`
    : '전제가 성립해도 결론은 성립하지 않을 수 있다';
  const candidate = analysis.suggestions[0];
  const addedAssumption = candidate ? prose(parse(candidate.formula)) : null;
  return {
    analysis, patternLabel,
    verdict: `전제가 모두 참이면서 결론(${conclusion})이 거짓인 경우가 있습니다. 현재 해석의 논증은 형식적으로 타당하지 않습니다.`,
    rebuttal: `${analysis.pattern?.name === 'Affirming the Consequent' ? '조건문의 후건이 참이어도 전건이 참이라고 단정할 수 없다. ' : analysis.pattern?.name === 'Denying the Antecedent' ? '조건문의 전건이 거짓이어도 후건은 참일 수 있다. ' : '전제와 결론 사이의 연결만으로 결론을 보장할 수 없다. '}${essentialCase}. 이때 모든 전제는 참이지만 결론은 거짓이다.${addedAssumption ? ` 결론을 보장하려면 추가 가정이 필요하다: ${addedAssumption}. 이 가정도 독립적으로 입증해야 한다.` : ' 현재 탐색 범위에서는 이를 막을 간단한 추가 가정을 찾지 못했다.'}`,
    improvement: candidate
      ? `${opening} 다음을 추가 전제로 가정하면 반례가 사라진다: ${addedAssumption}. 수정된 전제들은 함께 참일 수 있고 결론(${conclusion})이 형식적으로 따라온다. 이것은 형식적 수정 제안이며 사실적 신뢰성이나 설득력이 높아졌다는 뜻은 아니다. 이 가정에는 독립적인 근거가 필요하다.`
      : `${opening} 현재 탐색 범위에서는 일관성을 유지하며 결론(${conclusion})을 보장하는 간단한 추가 가정을 찾지 못했다. 결론을 약하게 바꾸거나 전제의 근거와 연결을 다시 검토하세요.`,
    addedAssumption,
  };
}
