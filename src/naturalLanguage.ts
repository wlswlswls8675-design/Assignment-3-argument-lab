import { analyze } from './logic';

export type Proposition = { symbol: string; meaning: string };
export type TranslationLine = { source: string; formula: string };
export type EquivalenceSuggestion = { left: string; right: string; reason: string };
export type NegationSuggestion = { positive: string; negative: string; reason: string };
export type Translation = { variables: Proposition[]; premises: TranslationLine[]; conclusion: TranslationLine; warnings: string[]; equivalenceSuggestions: EquivalenceSuggestion[]; negationSuggestions: NegationSuggestion[] };
export const naturalExample = '비가 오면 땅이 젖는다.\n땅이 젖는다.\n따라서 비가 온다.';

const symbols = ['P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y'];
const clean = (text: string) => text.trim().replace(/[.!。]+$/u, '').trim().replace(/\s+/g, ' ');
const predicates: Record<string, string> = {
  '오': '온다', '가': '간다', '하': '한다', '되': '된다', '보': '본다', '자': '잔다',
  '먹': '먹는다', '읽': '읽는다', '젖': '젖는다', '받': '받는다', '있': '있다', '없': '없다',
  '이': '이다', '아니': '아니다', '좋': '좋다', '나쁘': '나쁘다', '높': '높다', '낮': '낮다',
  '크': '크다', '작': '작다', '맞': '맞다', '틀리': '틀리다', '필요하': '필요하다',
  '가능하': '가능하다', '불가능하': '불가능하다', '충분하': '충분하다', '행복하': '행복하다',
};

/** Conservative, local suggestions: never treated as verified semantic translations. */
export function translateArgument(input: string): Translation {
  if (!input.trim()) throw new Error('분석할 문장을 입력해 주세요. 전제와 결론을 한 문장씩 적으면 됩니다.');
  if (input.length > 4000) throw new Error('입력은 4,000자 이하로 줄여 주세요.');
  const sentences = input.split(/[\n.!。]+/u).map(clean).filter(Boolean);
  if (sentences.length < 2) throw new Error('전제와 결론을 각각 적어 주세요. 결론은 “따라서” 또는 “결론:”으로 시작해 주세요.');
  if (sentences.length > 13) throw new Error('전제는 최대 12개, 결론은 1개까지 변환할 수 있습니다.');
  const warnings = new Set<string>();
  const variables: Proposition[] = [];
  const byMeaning = new Map<string, string>();
  const conclusionMarker = /^(?:결론적으로|따라서|그러므로|그러니|결론\s*:|∴|therefore\b|thus\b|hence\b|conclusion\s*:|so\b)[\s,:]*/i;
  const conclusions = sentences.flatMap((sentence, i) => conclusionMarker.test(sentence) ? [i] : []);
  if (conclusions.length > 1) throw new Error('결론이 여러 개 있습니다. “따라서” 또는 “결론:”으로 시작하는 결론을 하나만 남겨 주세요.');
  const conclusionIndex = conclusions[0] ?? sentences.length - 1;
  if (!conclusions.length) warnings.add('결론 표시가 없어 마지막 문장을 결론으로 제안했습니다. 전제·결론 구분을 확인하세요.');

  function stemToStatement(stem: string): string {
    stem = stem.trim();
    // Match longer descriptive endings before their shorter verb suffixes.
    for (const [ending, declarative] of Object.entries(predicates).sort((a, b) => b[0].length - a[0].length)) {
      if (stem.endsWith(ending)) return stem.slice(0, -ending.length) + declarative;
    }
    warnings.add(`“${stem}…”의 활용형을 확정하지 못했습니다. 변수 뜻과 다른 문장의 동일 여부를 직접 확인해 주세요.`);
    return stem.endsWith('다') ? stem : stem + '다';
  }

  function koreanCondition(stem: string, ending: string): string {
    if (ending === '이라면' || ending === '이면') return stem + '이다';
    if (ending === '라면') return stem + '다';
    if (ending === '다면') return stem + '다';
    return stemToStatement(stem);
  }

  function atom(raw: string): string {
    const meaning = clean(raw).replace(/^then\s+/i, '').replace(/^그러면\s*/, '').trim();
    if (!meaning) throw new Error('연결사 앞뒤에 완전한 문장을 입력해 주세요.');
    if (meaning.length > 250) throw new Error('각 단순 문장을 250자 이하로 줄여 주세요.');
    if (/[?？]/u.test(meaning)) throw new Error('질문은 참·거짓을 판정할 수 있는 평서문으로 바꿔 주세요.');
    // Extract polarity before looking up a proposition. Only explicit, structurally
    // bounded negation is normalized; an arbitrary "없다/못/불" remains independent.
    let base = meaning;
    let negative = false;
    let match: RegExpMatchArray | null;
    if ((match = meaning.match(/^(.+?)\s+수\s+없다$/u)) && !/(?:없|않|못|안\s)/u.test(match[1])) {
      base = `${match[1]} 수 있다`; negative = true;
    } else if ((match = meaning.match(/^(.+?)지\s*않는다$/u)) || (match = meaning.match(/^(.+?)지\s*않다$/u))) {
      base = stemToStatement(match[1]); negative = true;
    } else if ((match = meaning.match(/^(.+?)(?:이|가)\s*아니다$/u))) {
      base = `${match[1]}이다`; negative = true;
    } else if ((match = meaning.match(/^(.+?)\s+안\s+(.+)$/u)) && /(?:은|는|이|가|을|를|에|에서)$/u.test(match[1]) && /(?:는다|다)$/u.test(match[2])) {
      base = `${match[1]} ${match[2]}`; negative = true;
    }
    if (/\b(if|then|unless|and|or|not|neither|nor|either|because|only)\b|(?:만약|따라서|그러므로|때문에|아니면|거나|지만|지\s*않|안\s|못\s)/iu.test(base)) {
      throw new Error(`“${meaning}”의 연결 관계를 확정할 수 없습니다. “A이면 B이다”, “A 그리고 B”, “A 또는 B”처럼 나누어 적어 주세요.`);
    }
    const key = base.toLocaleLowerCase().replace(/\s+/g, '');
    const existing = byMeaning.get(key);
    if (existing) return negative ? `¬${existing}` : existing;
    if (variables.length >= 10) throw new Error('서로 다른 단순 문장이 10개를 넘었습니다. 문장을 줄이거나 같은 뜻의 표현을 통일해 주세요.');
    const symbol = symbols[variables.length];
    variables.push({ symbol, meaning: base }); byMeaning.set(key, symbol);
    return negative ? `¬${symbol}` : symbol;
  }

  function clause(raw: string, depth = 0): string {
    if (depth > 12) throw new Error('문장 구조가 너무 복잡합니다. 조건을 더 짧은 문장으로 나누어 주세요.');
    let text = clean(raw).replace(/[‘’]/g, "'").replace(/\bisn't\b/gi, 'is not').replace(/\baren't\b/gi, 'are not').replace(/\bdoesn't\b/gi, 'does not').replace(/\bdon't\b/gi, 'do not');
    // Reporting the proposition does not introduce a second truth-valued clause.
    const reported = text.match(/^(.+?)(?:다고|라고)\s+보아야\s+한다$/u);
    if (reported) {
      const suffix = text.slice(reported[1].length).startsWith('다고') ? '다' : '';
      text = reported[1] + suffix;
      warnings.add('“~다고 보아야 한다”를 앞의 명제에 대한 판단 표현으로 보았습니다. 확신·의무의 뉘앙스는 명제논리에 반영되지 않으므로 확인하세요.');
    }
    if (!text) throw new Error('연결사 앞뒤에 문장이 빠져 있습니다.');
    if (/[()]/.test(text)) throw new Error('자연어의 괄호 범위는 자동 해석하지 않습니다. 문장을 나누거나 변환 후 논리식에 괄호를 직접 지정해 주세요.');
    if (/\b(all|every|some|any|none|always|sometimes|must|might|probably|unless)\b|모든|누구나|어떤\s|항상|가끔|아마|반드시|에만|때만|경우에만|일\s*때|을\s*때|ㄹ\s*때|할\s*때|아닐\s*때/iu.test(text)) {
      throw new Error(`“${text}”에는 수량·가능성·시간·필요조건 등 별도 해석이 필요한 표현이 있습니다. 이 변환기는 단순 명제와 명시적인 조건문만 지원합니다.`);
    }
    const sub = (part: string) => clause(part, depth + 1);
    const binary = (left: string, op: string, right: string) => `(${sub(left)} ${op} ${sub(right)})`;
    let match: RegExpMatchArray | null;
    if ((match = text.match(/^(.+?)\s+if and only if\s+(.+)$/i))) return binary(match[1], '↔', match[2]);
    if ((match = text.match(/^(.+?)\s+only if\s+(.+)$/i))) return binary(match[1], '→', match[2]);
    if ((match = text.match(/^if\s+(.+?)(?:,\s*(?:then\s+)?|\s+then\s+)(.+)$/i))) return binary(match[1], '→', match[2]);
    if (/^if\b/i.test(text)) throw new Error('영어 조건문은 “If A, then B”처럼 쉼표 또는 then으로 조건과 결과를 구분해 주세요.');
    if ((match = text.match(/^(.+?)\s+if\s+(.+)$/i))) return binary(match[2], '→', match[1]);
    text = text.replace(/^만약\s*/, '');
    if ((match = text.match(/^(.+?)(이라면|이면|라면|다면|으면|면)\s*,?\s+(.+)$/u))) {
      return binary(koreanCondition(match[1], match[2]), '→', match[3].replace(/^그러면\s*/, ''));
    }
    const hasAnd = /\s(?:그리고|and)\s/i.test(text), hasOr = /\s(?:또는|혹은|or)\s/i.test(text);
    if (hasAnd && hasOr) throw new Error('그리고/또는이 함께 있는 문장은 묶는 순서가 모호합니다. 짧게 나누거나 논리식을 직접 입력해 주세요.');
    if ((match = text.match(/^(.+?)\s+(?:또는|혹은|or)\s+(.+)$/i))) {
      warnings.add('“또는 / or”는 둘 다 참인 경우도 허용하는 포괄적 논리합(∨)으로 해석했습니다.');
      return binary(match[1], '∨', match[2]);
    }
    if ((match = text.match(/^(.+?)\s+(?:그리고|and)\s+(.+)$/i))) return binary(match[1].replace(/,$/, ''), '∧', match[2]);
    if ((match = text.match(/^(.+?)(이고|고)\s+(.+)$/u))) return binary(match[2] === '이고' ? match[1] + '이다' : stemToStatement(match[1]), '∧', match[3]);
    if ((match = text.match(/^(?:not|아니다:)\s+(.+)$/i))) return `¬${sub(match[1])}`;
    if ((match = text.match(/^(.+?)\s+(is|are|was|were|can|will)\s+not\s+(.+)$/i))) return `¬${sub(`${match[1]} ${match[2]} ${match[3]}`)}`;
    if ((match = text.match(/^(.+?)\s+(does|do)\s+not\s+(.+)$/i))) {
      const verb = match[3].split(' ')[0];
      const conjugated = match[2].toLowerCase() === 'does' ? /[^aeiou]y$/i.test(verb) ? verb.slice(0, -1) + 'ies' : /(?:s|sh|ch|x|z|o)$/i.test(verb) ? verb + 'es' : verb + 's' : verb;
      return `¬${sub(`${match[1]} ${conjugated}${match[3].slice(verb.length)}`)}`;
    }
    if (/(?:었다|았다|였다|했다)$/u.test(text)) warnings.add('과거형과 현재형은 자동으로 같은 변수로 합치지 않습니다. 같은 사건을 뜻한다면 변환식을 직접 수정하세요.');
    return atom(text);
  }

  const translated = sentences.map((source, index) => {
    const sentence = (index === conclusionIndex ? source.replace(conclusionMarker, '') : source).replace(/^(?:전제\s*\d*\s*:|premise\s*\d*\s*:)\s*/i, '');
    try { return { source, formula: clause(sentence).replace(/^\(([A-Z] [→↔∧∨] [A-Z])\)$/, '$1') }; }
    catch (error) { throw new Error(`${index + 1}번째 문장: ${(error as Error).message}`); }
  });
  const conclusion = translated[conclusionIndex];
  const premises = translated.filter((_, index) => index !== conclusionIndex);
  analyze(premises.map(line => line.formula), conclusion.formula);
  warnings.add('같은 뜻의 표현도 문구가 다르면 다른 변수로 제안될 수 있습니다. 변수의 뜻·시제·대상과 연결 방향을 확인하세요.');
  const equivalenceSuggestions: EquivalenceSuggestion[] = [];
  const negationSuggestions: NegationSuggestion[] = [];
  for (let i = 0; i < variables.length; i++) for (let j = i + 1; j < variables.length; j++) {
    const a = variables[i].meaning.replace(/\s+/g, '').toLowerCase();
    const b = variables[j].meaning.replace(/\s+/g, '').toLowerCase();
    let shared = 0;
    while (shared < Math.min(a.length, b.length) && a[shared] === b[shared]) shared++;
    const sameEnglishWords = a.replace(/\b(is|are|was|were)\b/g, '').trim() === b.replace(/\b(is|are|was|were)\b/g, '').trim();
    const suggestedPositive = (value: string) => value.replace(/불가능하다$/u, '가능하다').replace(/없다$/u, '있다');
    if (suggestedPositive(a) === b || suggestedPositive(b) === a) {
      const positive = suggestedPositive(a) === b ? variables[j] : variables[i];
      const negative = suggestedPositive(a) === b ? variables[i] : variables[j];
      negationSuggestions.push({ positive: positive.symbol, negative: negative.symbol, reason: '표현상 반대일 수 있습니다. 실제로 논리적 부정 관계인지 확인해야 합니다.' });
      continue;
    }
    if ((shared >= 3 && shared >= Math.min(a.length, b.length) - 3) || sameEnglishWords) {
      equivalenceSuggestions.push({ left: variables[i].symbol, right: variables[j].symbol, reason: '시제·어미 또는 표현이 비슷합니다. 같은 사건인지 확인한 뒤 필요하면 논리식의 기호를 통일하세요.' });
    }
  }
  return { variables, premises, conclusion, warnings: [...warnings], equivalenceSuggestions, negationSuggestions };
}
