import { useState } from 'react';
import { ArrowRight, CheckCheck, Languages, TriangleAlert } from 'lucide-react';
import { analyze, assignmentsFor, parse } from './logic';
import { naturalExample, translateArgument, type Translation } from './naturalLanguage';
import { proseFeedback, type ProseFeedback } from './proseFeedback';
import type { Analysis } from './logic';

type ActiveArgument = { premises: string[]; conclusion: string; variableMapping: Record<string, string> };
type ActiveSnapshot = { argument: ActiveArgument; result: Analysis };
export default function NaturalLanguageInput({ onApply, activeSnapshot }: { onApply: (premises: string[], conclusion: string, variableMapping: Record<string, string>) => void; activeSnapshot: ActiveSnapshot | null }) {
  const [input, setInput] = useState('');
  const [translation, setTranslation] = useState<Translation | null>(null);
  const [source, setSource] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState('');
  const [applied, setApplied] = useState(false);
  const [appliedSignature, setAppliedSignature] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<ProseFeedback | null>(null);
  const stale = source !== input;
  const signature = (premises: string[], conclusion: string, mapping: Record<string, string>) => JSON.stringify({ premises, conclusion, mapping });
  const activeSignature = activeSnapshot ? signature(activeSnapshot.argument.premises, activeSnapshot.argument.conclusion, activeSnapshot.argument.variableMapping) : null;
  const previewBelongsToCurrent = appliedSignature === null || appliedSignature === activeSignature;
  const displayedFeedback = translation && appliedSignature !== null && appliedSignature === activeSignature && activeSnapshot ? proseFeedback(translation, activeSnapshot.result) : feedback;
  function edit(next: Translation) { setTranslation(next); try { setFeedback(proseFeedback(next)); setError(''); } catch (err) { setFeedback(null); setError((err as Error).message); } setConfirmed(false); setApplied(false); setAppliedSignature(null); }
  function convert() {
    try { const next = translateArgument(input); setTranslation(next); setFeedback(proseFeedback(next)); setSource(input); setConfirmed(false); setError(''); setApplied(false); setAppliedSignature(null); }
    catch (err) { setError((err as Error).message); setTranslation(null); setFeedback(null); }
  }
  function apply() {
    if (!translation || !confirmed || stale) return;
    try {
      const premises = translation.premises.map(line => line.formula);
      const conclusion = translation.conclusion.formula;
      analyze(premises, conclusion);
      const { variables } = assignmentsFor([...premises, conclusion].map(parse));
      const unknown = variables.filter(variable => !translation.variables.some(item => item.symbol === variable));
      if (unknown.length) throw new Error(`정의되지 않은 변수: ${unknown.join(', ')}. 아래 변수 표에 있는 기호를 사용해 주세요.`);
      if (translation.variables.some(variable => !variable.meaning.trim())) throw new Error('변수의 뜻을 빈칸 없이 적어 주세요.');
      setFeedback(proseFeedback(translation));
      const mapping = Object.fromEntries(translation.variables.map(variable => [variable.symbol, variable.meaning]));
      onApply(premises, conclusion, mapping); setApplied(true); setAppliedSignature(signature(premises, conclusion, mapping)); setError('');
    } catch (err) { setError((err as Error).message); }
  }
  return <section className="natural-panel panel" aria-labelledby="natural-title" lang="ko">
    <div className="natural-heading"><span className="step-icon"><Languages size={23} /></span><div><div className="eyebrow">WORDS → LOGIC</div><h2 id="natural-title">문장으로 논증을 분석하세요.</h2><p>전제와 결론을 적으면 분석, 개선안, 반박 글을 보여줍니다. 해석을 확인하고 수정할 수 있습니다.</p></div><span className="natural-local">한국어 · English</span></div>
    <div className="natural-input-grid"><div><label className="field-label" htmlFor="natural-input">일반 문장 입력</label><textarea id="natural-input" value={input} maxLength={4000} rows={5} placeholder={naturalExample} onChange={event => { setInput(event.target.value); setConfirmed(false); setApplied(false); setError(''); }} /><div className="natural-input-footer"><button className="text-link" onClick={() => { setInput(naturalExample); setConfirmed(false); setApplied(false); setError(''); }}>예시 문장 넣기</button><span>{input.length.toLocaleString()} / 4,000</span></div></div><div className="natural-guide"><strong>이렇게 입력해 주세요</strong><p>한 문장씩 줄을 바꾸거나 마침표로 구분하세요. 결론은 <b>“따라서”</b> 또는 <b>“결론:”</b>으로 시작하면 됩니다.</p><p><code>A이면 B</code> · <code>A 그리고 B</code><br /><code>A 또는 B</code> · <code>~지 않는다</code></p><small>브라우저에서 동작하는 규칙 기반 변환입니다. 자유로운 문장 전체를 이해하는 AI가 아니며, 복잡하거나 모호한 표현은 다시 작성해야 합니다. 사실 여부는 검증하지 않습니다.</small></div></div>
    <div className="natural-actions"><button className="button button-primary" onClick={convert} disabled={!input.trim()}>문장 분석하기 <ArrowRight size={16} /></button><span>분석 글은 제안한 해석에 근거합니다. 변수와 논리식을 꼭 확인하세요.</span></div>
    {error && <div className="error-message" role="alert"><TriangleAlert size={17} />{error}</div>}
    {displayedFeedback && translation && !stale && previewBelongsToCurrent && <div className="prose-feedback" role="region" aria-label="산문 논증 분석"><div className="prose-feedback-head"><span className="eyebrow">ANALYSIS IN WORDS</span><h3>{appliedSignature === activeSignature && appliedSignature !== null ? '확정된 논증 분석' : '해석 초안의 분석 · 미확정'}</h3>{displayedFeedback.patternLabel && <p className="recognized-pattern">확인된 추론 형식: <strong>{displayedFeedback.patternLabel}</strong></p>}<p>{displayedFeedback.verdict}</p></div><div className="prose-feedback-grid"><article><span className="prose-card-label">01 · 형식적 수정 제안</span><p>{displayedFeedback.improvement}</p><small>형식적 타당성은 전제의 사실성이나 논증의 설득력을 보장하지 않습니다. 추가 가정에는 독립적인 근거가 필요합니다.</small></article><article><span className="prose-card-label">02 · 이 논증에 대한 반박</span><p>{displayedFeedback.rebuttal}</p><small>논리적 반례 또는 전제 검토를 위한 예시 글입니다. 현실의 사실을 확인한 글은 아닙니다.</small></article></div></div>}
    {translation && <div className="translation-review"><div className="translation-review-heading"><h3>해석 확인 및 수정</h3><span>미검증 제안</span></div><p className="translation-intro">위 글은 아래 해석에 따라 작성됐습니다. 원문의 뜻과 일치하는지 확인하세요. 같은 뜻인데 변수가 나뉘었다면 기호를 통일할 수 있습니다.</p>
      <div className="translation-grid"><div><h4>변수의 뜻</h4>{translation.variables.map((variable, index) => <label className="variable-definition" key={variable.symbol}><code>{variable.symbol}</code><input aria-label={`${variable.symbol}의 뜻`} value={variable.meaning} maxLength={250} onChange={event => edit({ ...translation, variables: translation.variables.map((item, i) => i === index ? { ...item, meaning: event.target.value } : item) })} /></label>)}</div><div><h4>전제와 결론</h4>{[...translation.premises, translation.conclusion].map((line, index) => { const conclusion = index === translation.premises.length; return <div className="translated-line" key={index}><label htmlFor={`translated-${index}`}>{conclusion ? '결론' : `전제 ${index + 1}`}<span>{line.source}</span></label><input id={`translated-${index}`} aria-label={conclusion ? '변환된 결론' : `변환된 전제 ${index + 1}`} className="formula-input" value={line.formula} maxLength={500} onChange={event => edit(conclusion ? { ...translation, conclusion: { ...line, formula: event.target.value } } : { ...translation, premises: translation.premises.map((item, i) => i === index ? { ...item, formula: event.target.value } : item) })} /></div>; })}</div></div>
      {translation.equivalenceSuggestions.length > 0 && <div className="equivalence-suggestions"><strong>같은 뜻일 수도 있는 문장</strong>{translation.equivalenceSuggestions.map(item => <div className="equivalence-option" key={`${item.left}-${item.right}`}><p><code>{item.left}</code> “{translation.variables.find(v => v.symbol === item.left)?.meaning}” ↔ <code>{item.right}</code> “{translation.variables.find(v => v.symbol === item.right)?.meaning}”<br /><small>{item.reason}</small></p><button className="button button-small button-outline" onClick={() => { const replace = (formula: string) => formula.replace(new RegExp(`\\b${item.right}\\b`, 'g'), item.left); edit({ ...translation, premises: translation.premises.map(line => ({ ...line, formula: replace(line.formula) })), conclusion: { ...translation.conclusion, formula: replace(translation.conclusion.formula) }, equivalenceSuggestions: translation.equivalenceSuggestions.filter(other => other !== item) }); }}>같은 뜻으로 확인</button></div>)}</div>}
      {translation.negationSuggestions.length > 0 && <div className="equivalence-suggestions"><strong>부정 관계일 수도 있는 문장</strong>{translation.negationSuggestions.map(item => <div className="equivalence-option" key={`${item.positive}-${item.negative}`}><p><code>{item.positive}</code> “{translation.variables.find(v => v.symbol === item.positive)?.meaning}” ↔ <code>¬{item.positive}</code> “{translation.variables.find(v => v.symbol === item.negative)?.meaning}”<br /><small>{item.reason}</small></p><button className="button button-small button-outline" onClick={() => { const replace = (formula: string) => formula.replace(new RegExp(`\\b${item.negative}\\b`, 'g'), `¬${item.positive}`); edit({ ...translation, premises: translation.premises.map(line => ({ ...line, formula: replace(line.formula) })), conclusion: { ...translation.conclusion, formula: replace(translation.conclusion.formula) }, negationSuggestions: translation.negationSuggestions.filter(other => other !== item) }); }}>부정 관계로 확인</button></div>)}</div>}
      <ul className="translation-warnings">{translation.warnings.map(warning => <li key={warning}>{warning}</li>)}</ul>
      {stale && <div className="stale-notice" role="status">원문이 바뀌었습니다. “문장 분석하기”를 눌러 변환안을 갱신해 주세요.</div>}
      <label className="translation-confirm"><input type="checkbox" checked={confirmed} disabled={stale} onChange={event => setConfirmed(event.target.checked)} /><span>변수의 뜻과 논리식이 원문의 의도와 일치하는지 확인했습니다.</span></label>
      <button className="button button-primary" disabled={!confirmed || stale} onClick={apply}>확인한 논리식으로 분석 <ArrowRight size={16} /></button>
      {applied && <div className="natural-success" role="status"><CheckCheck size={17} />확인한 전제와 결론을 적용했습니다. 아래에서 분석 결과를 확인하세요.</div>}
    </div>}
  </section>;
}
