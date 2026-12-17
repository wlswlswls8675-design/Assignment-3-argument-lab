import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, Check, CheckCheck, ChevronDown, ChevronRight, CircleCheck, CircleHelp, Code2, FlaskConical, GitBranch, Info, Layers3, Lightbulb, Menu, Plus, RotateCcw, Search, ShieldCheck, Sparkles, Table2, Trash2, TriangleAlert, X } from 'lucide-react';
import { analyze, compareFormulas, pretty, type Analysis } from './logic';
import { examples, type Example } from './data';
import NaturalLanguageInput from './NaturalLanguageInput';

type Page = 'home' | 'analyzer' | 'library';
type Draft = { premises: string[]; conclusion: string; title: string; variableMapping?: Record<string, string> };
type ConfirmedArgument = Draft & { variableMapping: Record<string, string> };
type AnalysisSnapshot = { argument: ConfirmedArgument; result: Analysis };
const initialDraft = { premises: ['P → Q', 'Q'], conclusion: 'P', title: 'Untitled argument' };
function readDraft(): Draft {
  try {
    const value = JSON.parse(localStorage.getItem('argument-lab-draft') || 'null');
    if (value && Array.isArray(value.premises) && value.premises.length <= 12 && value.premises.every((p: unknown) => typeof p === 'string') && typeof value.conclusion === 'string') return { ...value, title: typeof value.title === 'string' ? value.title : 'Untitled argument' };
  } catch { /* Storage may be unavailable; the lab remains functional. */ }
  return initialDraft;
}
function pageFromHash(): Page { const hash = window.location.hash.slice(1); return hash === 'analyzer' || hash === 'library' ? hash : 'home'; }

export default function App() {
  const [page, setPage] = useState<Page>(pageFromHash);
  const [draft, setDraft] = useState<Draft>(readDraft);
  const [snapshot, setSnapshot] = useState<AnalysisSnapshot | null>(null);
  const updateDraft = (next: Draft) => { setDraft(next); setSnapshot(null); };
  const commitArgument = (next: ConfirmedArgument) => {
    const result = analyze(next.premises, next.conclusion);
    setDraft({ premises: [...next.premises], conclusion: next.conclusion, title: next.title, variableMapping: { ...next.variableMapping } });
    setSnapshot({ argument: { ...next, premises: [...next.premises], variableMapping: { ...next.variableMapping } }, result });
  };
  const [mobileMenu, setMobileMenu] = useState(false);
  useEffect(() => { const change = () => { setPage(pageFromHash()); setMobileMenu(false); window.scrollTo(0, 0); }; window.addEventListener('hashchange', change); return () => window.removeEventListener('hashchange', change); }, []);
  useEffect(() => { try { localStorage.setItem('argument-lab-draft', JSON.stringify(draft)); } catch { /* Optional local persistence. */ } }, [draft]);
  useEffect(() => { document.title = `${page === 'home' ? 'Make your reasoning stronger' : page === 'analyzer' ? 'Argument Analyzer' : 'Logic Library'} — Argument Lab`; }, [page]);
  function loadExample(example: Example) { commitArgument({ premises: [...example.premises], conclusion: example.conclusion, title: example.name, variableMapping: {} }); window.location.hash = 'analyzer'; setPage('analyzer'); window.scrollTo(0, 0); }
  return <>
    <a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); document.getElementById('main-content')?.focus(); }}>Skip to content</a>
    <header className="site-header"><div className="header-inner">
      <a className="brand" href="#home" aria-label="Argument Lab home"><span className="brand-symbol">A<span>·</span></span><span>argument<span className="brand-light">lab</span><span className="brand-dot">.</span></span></a>
      <nav className={mobileMenu ? 'main-nav open' : 'main-nav'} aria-label="Main navigation">
        <a href="#home" className={page === 'home' ? 'active' : ''} aria-current={page === 'home' ? 'page' : undefined}>Home</a>
        <a href="#analyzer" className={page === 'analyzer' ? 'active' : ''} aria-current={page === 'analyzer' ? 'page' : undefined}>Analyzer</a>
        <a href="#library" className={page === 'library' ? 'active' : ''} aria-current={page === 'library' ? 'page' : undefined}>Logic Library <ArrowUpRight size={13} /></a>
      </nav>
      <div className="header-right"><span className="local-badge"><span /> A space for clearer thinking</span><a href="#analyzer" className="button button-small button-dark">Open the lab <ArrowUpRight size={15} /></a><button className="menu-toggle icon-button" aria-label="Toggle navigation" aria-expanded={mobileMenu} onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? <X /> : <Menu />}</button></div>
    </div></header>
    <main id="main-content" tabIndex={-1}>
      {page === 'home' && <Home loadExample={loadExample} />}
      {page === 'analyzer' && <Analyzer draft={draft} setDraft={updateDraft} snapshot={snapshot} commitArgument={commitArgument} loadExample={loadExample} />}
      {page === 'library' && <Library loadExample={loadExample} />}
    </main>
    <footer className="site-footer"><a href="#home" className="footer-brand">argumentlab<span>.</span></a><p>A little logic. A lot more clarity.</p><span><span className="tiny-dot" /> Runs locally. Think freely.</span><a href="#library">Made for curious minds <ArrowUpRight size={13} /></a></footer>
  </>;
}

function Home({ loadExample }: { loadExample: (example: Example) => void }) {
  return <div className="home-page">
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow"><span className="tiny-dot" /> YOUR THINKING, UNDER THE MICROSCOPE</div>
        <h1>Good arguments<br />don’t just happen.<br /><span>They’re built.</span></h1>
        <p className="hero-description">Turn “I think so” into “here’s why.” Build, challenge, and refine your arguments in a hands-on logic lab.</p>
        <div className="hero-actions"><a className="button button-primary" href="#analyzer">Start an analysis <ArrowRight size={17} /></a><a className="text-link" href="#library"><BookOpen size={17} /> Explore the basics <ArrowUpRight size={15} /></a></div>
        <div className="hero-notes"><span><Check size={13} /> No sign-up needed</span><span><Check size={13} /> All in your browser</span><span><Check size={13} /> Built for learning</span></div>
      </div>
      <div className="hero-visual" aria-label="Example: affirming the consequent has a counterexample">
        <div className="visual-grid" /><span className="floating-symbol symbol-one">∧</span><span className="floating-symbol symbol-two">¬</span><span className="floating-symbol symbol-three">∴</span>
        <div className="argument-preview"><div className="preview-top"><span><FlaskConical size={15} /> A LITTLE EXPERIMENT</span><span className="window-dots">•••</span></div>
          <div className="preview-body"><div className="preview-title">Does the conclusion follow?<span>Let’s put it to the test.</span></div>
            <div className="preview-formula"><span className="formula-index">01</span><strong>P <span>→</span> Q</strong><span className="formula-note">If it rains, the ground is wet.</span></div>
            <div className="preview-formula"><span className="formula-index">02</span><strong>Q</strong><span className="formula-note">The ground is wet.</span></div>
            <div className="preview-formula conclusion-preview"><span className="therefore">∴</span><strong>P</strong><span className="formula-note">Therefore, it rained?</span></div>
            <div className="preview-warning"><span className="warning-icon"><TriangleAlert size={17} /></span><div><strong>Not so fast.</strong><p>The ground could be wet for another reason.</p></div><span className="status-pill amber">Invalid</span></div>
          </div><button className="preview-bottom" onClick={() => loadExample(examples[1])}><span>Find the gap in this argument</span><ArrowRight size={16} /></button>
        </div>
        <div className="counterexample-float"><span className="float-icon"><Search size={18} /></span><div><span>ONE COUNTEREXAMPLE IS ENOUGH</span><strong>P = false <span>·</span> Q = true</strong></div><span className="small-cross">×</span></div>
        <div className="visual-caption"><span className="caption-line" /> Question the leap. Strengthen the logic.</div>
      </div>
    </section>
    <section className="capabilities-strip" aria-label="Lab capabilities"><span>LESS GUESSWORK.<br /><strong>MORE REASONING.</strong></span><div><GitBranch size={18} /> Propositional logic</div><div><Table2 size={18} /> Exhaustive truth tables</div><div><Search size={18} /> Concrete counterexamples</div><div><ShieldCheck size={18} /> Private by design</div></section>
    <section className="workflow-section"><div className="section-heading"><div><div className="eyebrow">FROM AN IDEA TO A BETTER ARGUMENT</div><h2>Think it. Test it. <span>Make it stronger.</span></h2></div><p>Not just an answer.<br />A way to understand why.</p></div>
      <div className="workflow-cards">
        <WorkflowCard number="01" icon={<Layers3 size={23} />} title="Build your case" description="Start with your premises and a conclusion. We’ll help you put your reasoning into clear, symbolic form." detail={<><span>P → Q</span><span>P</span><ArrowRight size={14} /><span>∴ Q</span></>} />
        <WorkflowCard number="02" icon={<Search size={23} />} title="Put it to the test" description="Explore every possibility. See whether your conclusion follows—and find the exact cases where it doesn’t." detail={<><span className="mini-value">T</span><span className="mini-value">T</span><span className="mini-value false">F</span><span className="mini-detail"><span className="tiny-dot amber-dot" /> Counterexample found</span></>} />
        <WorkflowCard number="03" icon={<Sparkles size={23} />} title="Refine your reasoning" description="Discover the missing assumptions. Try a suggested premise and see how it changes your argument." detail={<><span className="mini-added">+ Q → P</span><ArrowRight size={14} /><span className="mini-detail teal"><CircleCheck size={14} /> Stronger argument</span></>} />
      </div>
    </section>
    <section className="examples-section"><div className="section-heading"><div><div className="eyebrow">A GOOD PLACE TO START</div><h2>Small arguments. <span>Big insights.</span></h2></div><a href="#library" className="text-link">Visit the Logic Library <ArrowUpRight size={16} /></a></div>
      <div className="example-cards">{examples.slice(0, 3).map((example, i) => <button className="example-card" key={example.name} onClick={() => loadExample(example)}><div><span className={'example-category ' + (i === 1 ? 'amber-text' : '')}>{i === 1 ? <TriangleAlert size={14} /> : <CircleCheck size={14} />}{example.category}</span><ArrowUpRight size={19} /></div><h3>{example.name}</h3><p>{example.label}</p><div className="example-notation">{example.premises.map((premise, i) => <span key={i}>{premise}</span>)}<span className="notation-conclusion">∴ {example.conclusion}</span></div></button>)}</div>
    </section>
    <section className="home-bottom"><div className="bottom-icon"><Lightbulb size={25} /></div><div><h3>Logic checks the reasoning. You bring the context.</h3><p>A valid argument means the conclusion follows from its premises—not that those premises are facts.</p></div><a href="#library" aria-label="Learn about validity and truth"><ArrowUpRight size={23} /></a></section>
  </div>;
}

function WorkflowCard({ number, icon, title, description, detail }: { number: string; icon: React.ReactNode; title: string; description: string; detail: React.ReactNode }) {
  return <article className="workflow-card"><div className="workflow-card-top"><span className="step-icon">{icon}</span><span className="step-number">{number}</span></div><h3>{title}</h3><p>{description}</p><div className="workflow-detail">{detail}</div></article>;
}

function Analyzer({ draft, setDraft, snapshot, commitArgument, loadExample }: { draft: Draft; setDraft: (draft: Draft) => void; snapshot: AnalysisSnapshot | null; commitArgument: (argument: ConfirmedArgument) => void; loadExample: (example: Example) => void }) {
  const result = snapshot?.result ?? null;
  const analyzedDraft = snapshot?.argument ?? null;
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'overview' | 'table' | 'refine'>('overview');
  const [help, setHelp] = useState(false);
  const [notice, setNotice] = useState('');
  const [filter, setFilter] = useState('all');
  const [tablePage, setTablePage] = useState(0);
  const focusInput = useRef<HTMLInputElement | null>(null);
  function run(next = draft, variableMapping: Record<string, string> = next.variableMapping ?? {}) {
    try { commitArgument({ ...next, variableMapping }); setError(''); setFilter('all'); setTablePage(0); }
    catch (err) { setError((err as Error).message); setDraft(next); }
  }
  const updatePremise = (index: number, value: string) => { setDraft({ ...draft, premises: draft.premises.map((p, i) => i === index ? value : p) }); setNotice(''); };
  function insertOperator(operator: string) {
    const input = focusInput.current;
    if (!input) return;
    const start = input.selectionStart ?? input.value.length, end = input.selectionEnd ?? start;
    const value = input.value.slice(0, start) + operator + input.value.slice(end);
    if (input.dataset.premise !== undefined) updatePremise(Number(input.dataset.premise), value); else setDraft({ ...draft, conclusion: value });
    requestAnimationFrame(() => { input.focus(); input.setSelectionRange(start + operator.length, start + operator.length); });
  }
  function applySuggestion(formula: string) {
    const next = { ...draft, premises: [...draft.premises, formula] };
    run(next, analyzedDraft?.variableMapping); setTab('overview'); setNotice(`Added ${formula} as a hypothetical premise and reanalyzed your argument.`);
  }
  const filteredRows = result?.rows.filter(row => filter === 'all' || (filter === 'satisfying' ? row.satisfies : row.counterexample)) ?? [];
  return <div className="inner-page analyzer-page"><div className="page-heading"><div><div className="eyebrow"><FlaskConical size={14} /> THE WORKSPACE</div><h1>Argument analyzer<span>.</span></h1><p>Give your reasoning a closer look.</p></div><div className="page-meta"><span className="tiny-dot" /> Private, local, and reproducible</div></div>
    <NaturalLanguageInput activeSnapshot={snapshot} onApply={(premises, conclusion, variableMapping) => { const next = { premises, conclusion, title: 'Natural-language argument' }; run(next, variableMapping); setTab('overview'); setNotice('확인한 자연어 변환안을 적용하고 분석했습니다.'); }} />
    <div className="analyzer-layout"><section className="panel builder-panel" aria-labelledby="builder-title"><div className="panel-header"><h2 id="builder-title"><Layers3 size={18} /> Build your argument</h2><button className="icon-button" title="Reset argument" aria-label="Reset argument" onClick={() => { setDraft({ premises: [''], conclusion: '', title: 'Untitled argument' }); setError(''); setNotice(''); }}><RotateCcw size={16} /></button></div>
      <div className="builder-content"><label className="field-label" htmlFor="example-select">START WITH AN EXAMPLE <span>optional</span></label><div className="select-wrap"><select id="example-select" value="" onChange={e => { const example = examples.find(x => x.name === e.target.value); if (example) loadExample(example); }}><option value="">Choose an example…</option>{examples.map(example => <option key={example.name}>{example.name}</option>)}</select><ChevronDown size={15} /></div>
        <div className="builder-divider"><span>or build your own</span></div>
        <form onSubmit={e => { e.preventDefault(); setNotice(''); run(); }}><div className="field-label">PREMISES <span>What are you assuming?</span></div>
          <div className="premise-fields">{draft.premises.map((premise, i) => <div className="premise-field" key={i}><span className="input-index">{String(i + 1).padStart(2, '0')}</span><input aria-label={`Premise ${i + 1}`} data-premise={i} value={premise} placeholder="e.g. P → Q" maxLength={500} onFocus={e => { focusInput.current = e.target; }} onChange={e => updatePremise(i, e.target.value)} autoComplete="off" spellCheck={false} /><button type="button" className="icon-button delete-premise" aria-label={`Remove premise ${i + 1}`} onClick={() => setDraft({ ...draft, premises: draft.premises.filter((_, index) => index !== i) })}><Trash2 size={14} /></button></div>)}</div>
          {draft.premises.length === 0 && <p className="small-muted">No premises. The lab will check whether the conclusion is a tautology.</p>}
          <button type="button" className="add-premise" disabled={draft.premises.length >= 12} onClick={() => setDraft({ ...draft, premises: [...draft.premises, ''] })}><Plus size={15} /> Add premise <span>{draft.premises.length}/12</span></button>
          <label className="field-label conclusion-label" htmlFor="conclusion">CONCLUSION <span>What should follow?</span></label><div className="premise-field conclusion-field"><span className="input-index">∴</span><input id="conclusion" value={draft.conclusion} placeholder="e.g. Q" maxLength={500} onFocus={e => { focusInput.current = e.target; }} onChange={e => setDraft({ ...draft, conclusion: e.target.value })} autoComplete="off" spellCheck={false} /></div>
          <div className="operator-bar" aria-label="Insert an operator">{[['¬', 'NOT'], ['∧', 'AND'], ['∨', 'OR'], ['→', 'IMPLIES'], ['↔', 'IFF'], ['()', 'PARENTHESES']].map(([symbol, name]) => <button type="button" key={symbol} title={`Insert ${name}`} aria-label={`Insert ${name}`} onMouseDown={e => e.preventDefault()} onClick={() => insertOperator(symbol)}>{symbol}</button>)}<button type="button" className="syntax-toggle" title="Formula syntax help" aria-label="Formula syntax help" onClick={() => setHelp(!help)} aria-expanded={help}><CircleHelp size={16} /></button></div>
          {help && <div className="syntax-help"><strong>A quick syntax guide</strong><p>Use P, Q, or names like RAIN. Type ! or ~ for ¬, & for ∧, | for ∨, -&gt; for →, and &lt;-&gt; for ↔. NOT, AND, OR, IFF also work.</p><p>Precedence: ¬, ∧, ∨, →, ↔. Implication groups right to left. Use parentheses to make grouping explicit.</p><code>(P → Q) ∧ ¬R</code></div>}
          {error && <div className="error-message" role="alert"><TriangleAlert size={17} /><span>{error}</span></div>}
          <button className="button button-primary analyze-button" type="submit"><FlaskConical size={17} /> Analyze argument <ArrowRight size={17} /></button><p className="builder-footnote">Up to 10 variables. Every possibility checked.</p>
        </form>
      </div><div className="builder-tip"><Lightbulb size={18} /><p><strong>A premise is a starting point.</strong><br />The lab tests what follows from it, not whether it’s true in the real world.</p></div></section>
      <section className="results-column" aria-label="Analysis results">
        {notice && result && <div className="notice" role="status"><CheckCheck size={17} />{notice}</div>}
        <div className="panel results-panel"><div className="panel-header"><h2><GitBranch size={18} /> The results</h2>{result && <span className="results-count">{result.rows.length.toLocaleString()} possibilities checked</span>}</div>
          {!result ? <div className="empty-results"><div className="empty-result-art"><GitBranch size={38} /><span>∴</span></div><div className="eyebrow">CURIOSITY IS A GOOD START</div><h2>Let’s follow your logic.</h2><p>Enter your premises and conclusion, then analyze<br className="desktop-break" /> to see what holds up—and what needs a little work.</p><button className="text-link" onClick={() => loadExample(examples[1])}>Try a ready-made example <ArrowRight size={16} /></button><div className="empty-result-features"><span><CircleCheck size={15} /> Validity</span><span><Table2 size={15} /> Truth table</span><span><Sparkles size={15} /> Refinements</span></div></div> : <>
            <div className="result-tabs" role="tablist" aria-label="Analysis views">{(['overview', 'table', 'refine'] as const).map(value => <button key={value} id={`tab-${value}`} role="tab" aria-selected={tab === value} aria-controls={`tabpanel-${value}`} tabIndex={tab === value ? 0 : -1} onKeyDown={e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const values = ['overview', 'table', 'refine'] as const; const next = values[(values.indexOf(value) + (e.key === 'ArrowRight' ? 1 : 2)) % 3]; setTab(next); document.getElementById(`tab-${next}`)?.focus(); } }} className={tab === value ? 'selected' : ''} onClick={() => setTab(value)}>{value === 'overview' ? 'Overview' : value === 'table' ? 'Truth table' : 'Refine argument'}{value === 'refine' && result.suggestions.length > 0 && <span>{result.suggestions.length}</span>}</button>)}</div>
            <div className="result-content" role="tabpanel" id={`tabpanel-${tab}`} aria-labelledby={`tab-${tab}`}>
              {tab === 'overview' && <><div className={`verdict ${!result.consistent ? 'verdict-warning' : result.valid ? 'verdict-valid' : 'verdict-invalid'}`}><span className="verdict-icon">{result.valid && result.consistent ? <CircleCheck size={25} /> : <TriangleAlert size={25} />}</span><div><div className="eyebrow">{!result.consistent ? 'INCONSISTENT PREMISES' : result.valid ? 'THE CONCLUSION FOLLOWS' : 'THERE’S A GAP IN THE REASONING'}</div><h2>{!result.consistent ? 'Vacuously valid.' : result.valid ? 'Your argument is valid.' : 'Your argument is invalid.'}</h2><p>{!result.consistent ? 'Your premises cannot all be true at once. The argument is formally valid only because no assignment satisfies them.' : result.valid ? 'Whenever all your premises are true, your conclusion is true too.' : 'Your premises can all be true while your conclusion is false. One such case is enough to break the inference.'}</p></div></div>
                <div className="result-metrics"><div><span>PREMISES</span><strong>{result.consistent ? 'Consistent' : 'Inconsistent'}</strong><small>{result.satisfying} satisfying {result.satisfying === 1 ? 'assignment' : 'assignments'}</small></div><div><span>COUNTEREXAMPLES</span><strong>{result.counterexamples.length.toLocaleString()} <small>found</small></strong><small>{result.valid ? 'No case defeats the conclusion' : 'Premises true, conclusion false'}</small></div><div><span>VARIABLES</span><strong>{result.variables.length} <small>/ 10</small></strong><small>{result.variables.join(', ')}</small></div></div>
                {result.counterexamples.length > 0 && <div className="counterexample-box"><div className="subsection-title"><h3><Search size={17} /> Meet your counterexample</h3><span>01 / {String(result.counterexamples.length).padStart(2, '0')}</span></div><div className="assignment-chips">{Object.entries(result.counterexamples[0].assignment).map(([variable, value]) => <span className={value ? 'assignment-true' : 'assignment-false'} key={variable}><b>{variable}</b><span>=</span>{value ? 'true' : 'false'}</span>)}</div><p>In this case, {analyzedDraft?.premises.length ? 'every premise is true' : 'there are no premises to violate'}, but <strong>{pretty(analyzedDraft?.conclusion ?? '')} is false</strong>. So the conclusion is not guaranteed.</p><button className="text-link" onClick={() => { setFilter('counterexamples'); setTablePage(0); setTab('table'); }}>Inspect in the truth table <ArrowRight size={14} /></button></div>}
                {result.pattern && <div className="fallacy-note"><Info size={18} /><div><strong>Recognized pattern: {result.pattern.name} · {result.pattern.valid ? 'valid' : 'invalid'}</strong><p>{result.pattern.explanation}</p><a href="#library" className="text-link">Understand this pattern <ArrowUpRight size={13} /></a></div></div>}
                {result.redundant.length > 0 && <div className="info-box"><Info size={17} /><p><strong>Redundancy check:</strong> {result.redundant.length === 1 ? `Premise ${result.redundant[0] + 1} can be removed without changing validity.` : `The following premises can each be removed separately without changing validity: ${result.redundant.map(i => i + 1).join(', ')}. This does not mean they can all be removed together.`}</p></div>}
                {!result.valid && <button className="refine-cta" onClick={() => setTab('refine')}><span className="step-icon"><Sparkles size={20} /></span><span><strong>What would make this argument work?</strong><small>Explore candidate assumptions and test a revision.</small></span><ArrowRight size={18} /></button>}
                <div className="formal-note"><Code2 size={16} /><span>Validity tests Γ ∧ ¬C. Consistency tests Γ.<br />Formal validity does not establish factual truth.</span></div>
              </>}
              {tab === 'table' && <><div className="table-heading"><div><h3>Every possibility, laid out.</h3><p>Γ means all premises are true together.</p><p>Result: Supports = premises and conclusion true · Counterexample = premises true, conclusion false · — = at least one premise false.</p></div><label className="table-filter">Show<select value={filter} onChange={e => { setFilter(e.target.value); setTablePage(0); }}><option value="all">All assignments</option><option value="satisfying">Satisfying premises</option><option value="counterexamples">Counterexamples</option></select></label></div><div className="table-scroll"><table><caption className="sr-only">Truth table for the analyzed argument. Counterexamples are marked in the last column.</caption><thead><tr><th>#</th>{result.variables.map(variable => <th key={variable}>{variable}</th>)}{analyzedDraft?.premises.map((premise, i) => <th key={i} title={`Premise ${i + 1}`}>{pretty(premise)}</th>)}<th>Γ</th><th>∴ {pretty(analyzedDraft?.conclusion ?? '')}</th><th>Result</th></tr></thead><tbody>{filteredRows.slice(tablePage * 32, (tablePage + 1) * 32).map((row, index) => <tr key={index} className={row.counterexample ? 'counterexample-row' : ''}><td>{result.rows.indexOf(row) + 1}</td>{[...result.variables.map(variable => row.assignment[variable]), ...row.premises, row.satisfies, row.conclusion].map((value, i) => <td key={i}><span className={value ? 'truth-value true' : 'truth-value false'}>{value ? 'T' : 'F'}</span></td>)}<td>{row.counterexample ? <span className="row-result">Counterexample</span> : row.satisfies ? <span className="teal">Supports</span> : '—'}</td></tr>)}</tbody></table>{filteredRows.length === 0 && <div className="table-empty">No assignments match this filter.</div>}</div><div className="table-pagination"><span>{filteredRows.length} assignments · T = true, F = false</span>{filteredRows.length > 32 && <div><button className="button button-small button-outline" disabled={tablePage === 0} onClick={() => setTablePage(tablePage - 1)}>Previous</button><span>{tablePage + 1} / {Math.ceil(filteredRows.length / 32)}</span><button className="button button-small button-outline" disabled={(tablePage + 1) * 32 >= filteredRows.length} onClick={() => setTablePage(tablePage + 1)}>Next</button></div>}</div><h3 className="classification-title">Formula classifications</h3><div className="classification-list">{result.classifications.map((classification, i) => <div key={i}><span>{i === (analyzedDraft?.premises.length ?? 0) ? 'Conclusion' : `Premise ${i + 1}`}<code>{pretty(i === (analyzedDraft?.premises.length ?? 0) ? analyzedDraft!.conclusion : analyzedDraft!.premises[i])}</code></span><span className="classification-status"><strong>{classification}</strong><small>{classification === 'Contradiction' ? 'Unsatisfiable' : 'Satisfiable'}</small></span></div>)}</div></>}
              {tab === 'refine' && <><div className="refine-heading"><span className="step-icon"><Sparkles size={23} /></span><h3>A new premise. A stronger argument.</h3><p>These candidates eliminate every counterexample while keeping your premises consistent.</p></div><div className="assumption-warning"><TriangleAlert size={18} /><p><strong>Assumptions, not established facts.</strong> Only add a premise if you have an independent reason to accept it in your real-world context.</p></div>{result.suggestions.length > 0 ? <div className="suggestion-list">{result.suggestions.map((suggestion, i) => <div className="suggestion-card" key={suggestion.formula}><div><span className="suggestion-label">CANDIDATE {String(i + 1).padStart(2, '0')}</span><code>{suggestion.formula}</code><small><CircleCheck size={13} /> Valid & consistent · {suggestion.models} satisfying {suggestion.models === 1 ? 'case' : 'cases'}</small><p className="suggestion-explanation">Adding this premise rules out every case where the original premises hold and the conclusion fails. At least one assignment still satisfies the revised premises. Independent evidence is needed before treating this premise as true.</p></div><button className="button button-small button-primary" disabled={draft.premises.length >= 12} onClick={() => applySuggestion(suggestion.formula)}>Apply & reanalyze <Plus size={14} /></button></div>)}</div> : <div className="no-suggestions"><CircleCheck size={27} /><h3>{!result.consistent ? 'Resolve the conflicting premises first.' : result.valid ? 'Your argument already holds up.' : 'No candidate found within this search scope.'}</h3><p>{!result.consistent ? 'Adding more premises cannot repair a contradiction. Edit or remove a conflicting premise and analyze again.' : result.valid ? 'No additional assumption is needed for formal validity.' : 'Try revisiting your premises. The lab searches literals and simple implications over your existing variables; more complex revisions may exist.'}</p></div>}<div className="formal-note"><Info size={17} /><span>Search scope: literals and implications between literals over existing variables. We exclude redundant assumptions and anything equivalent to your conclusion, then rank by simplicity.</span></div></>}
            </div>
          </>}
        </div><p className="results-footer"><ShieldCheck size={14} /> Your argument stays in this browser. No account, no external AI.</p>
      </section>
    </div>
  </div>;
}

const concepts = [
  { title: 'Validity is about the connection', icon: <GitBranch size={22} />, body: 'An argument is valid when there is no possible case where all the premises are true and the conclusion is false. It does not tell you whether those premises are factually true.', formula: 'Γ ⊨ C  exactly when  Γ ∧ ¬C is unsatisfiable' },
  { title: 'Consistency is about coexistence', icon: <Layers3 size={22} />, body: 'Premises are consistent if at least one assignment makes all of them true together. P and ¬P are inconsistent. In classical logic, inconsistent premises make any conclusion vacuously valid.', formula: 'Consistent premises: at least one model of Γ' },
  { title: 'One counterexample is enough', icon: <Search size={22} />, body: 'A counterexample is an assignment where every premise is true and the conclusion is false. For P → Q, Q ∴ P, set P to false and Q to true. Both premises hold, but P does not.', formula: 'P = false, Q = true  ⇒  Γ = true, C = false' },
  { title: 'Truth tables leave nothing out', icon: <Table2 size={22} />, body: 'With n distinct variables, a truth table has 2ⁿ rows. A tautology is always true; a contradiction is always false; a contingent formula is true in some rows and false in others. Tautologies and contingent formulas are satisfiable.', formula: 'P ∨ ¬P: tautology   ·   P ∧ ¬P: contradiction' },
];
function Library({ loadExample }: { loadExample: (example: Example) => void }) {
  const [search, setSearch] = useState('');
  const [section, setSection] = useState('all');
  const [left, setLeft] = useState('P → Q');
  const [right, setRight] = useState('¬P ∨ Q');
  const [comparison, setComparison] = useState<ReturnType<typeof compareFormulas> | null>(null);
  const [comparisonError, setComparisonError] = useState('');
  const [compared, setCompared] = useState('');
  const query = search.toLowerCase();
  const visibleExamples = examples.filter(e => `${e.name} ${e.description} ${e.category}`.toLowerCase().includes(query));
  const visibleConcepts = concepts.filter(c => `${c.title} ${c.body}`.toLowerCase().includes(query));
  return <div className="inner-page library-page"><div className="page-heading"><div><div className="eyebrow"><BookOpen size={14} /> A FIELD GUIDE TO CLEAR THINKING</div><h1>The logic library<span>.</span></h1><p>A few foundations. A whole new way to reason.</p></div><a href="#analyzer" className="button button-outline">Put it into practice <ArrowUpRight size={16} /></a></div><div className="library-toolbar"><div className="library-categories" aria-label="Library categories">{[['all', 'Everything'], ['concepts', 'Core concepts'], ['rules', 'Inference patterns'], ['tools', 'Connectives & tools']].map(([value, label]) => <button key={value} className={section === value ? 'selected' : ''} onClick={() => setSection(value)} aria-pressed={section === value}>{label}</button>)}</div><div className="search-field"><Search size={17} /><input aria-label="Search the library" placeholder="Find a concept or pattern…" value={search} onChange={e => setSearch(e.target.value)} />{search && <button className="icon-button" aria-label="Clear search" onClick={() => setSearch('')}><X size={14} /></button>}</div></div>
    {(section === 'all' || section === 'concepts') && <section className="library-section"><div className="library-section-title"><h2>Start with the foundations</h2><span>01 / CORE CONCEPTS</span></div><div className="concept-grid">{visibleConcepts.map(concept => <article className="concept-card" key={concept.title}><span className="step-icon">{concept.icon}</span><h3>{concept.title}</h3><p>{concept.body}</p><div className="concept-formula">{concept.formula}</div></article>)}</div>{visibleConcepts.length === 0 && <p className="no-search-results">No core concepts match “{search}”. Try “validity” or “truth”.</p>}</section>}
    {(section === 'all' || section === 'rules') && <section className="library-section"><div className="library-section-title"><h2>Learn the patterns. Spot the gaps.</h2><span>02 / INFERENCE PATTERNS</span></div><div className="library-rule-grid">{visibleExamples.map(example => <article className="library-rule-card" key={example.name}><span className={`example-category ${example.category !== 'Valid argument' ? 'amber-text' : ''}`}>{example.category === 'Valid argument' ? <CircleCheck size={14} /> : <TriangleAlert size={14} />}{example.category}</span><h3>{example.name}</h3><div className="library-rule-formula">{example.premises.join(', ')} <span>∴</span> {example.conclusion}</div><p>{example.description}</p><button className="text-link" onClick={() => loadExample(example)}>Try in the analyzer <ArrowUpRight size={15} /></button></article>)}</div>{visibleExamples.length === 0 && <p className="no-search-results">No inference patterns match “{search}”. Try “modus” or “fallacy”.</p>}</section>}
    {(section === 'all' || section === 'tools') && !search && <section className="library-section"><div className="library-section-title"><h2>The language of logic</h2><span>03 / CONNECTIVES & TOOLS</span></div><div className="tools-grid"><div className="panel connective-panel"><h3>Five small symbols. Many possibilities.</h3><p>Use symbols or their keyboard-friendly alternatives.</p><div className="table-scroll"><table><thead><tr><th>Symbol</th><th>Meaning</th><th>Type it</th><th>True when…</th></tr></thead><tbody>{[['¬', 'NOT', '!P', 'P is false'], ['∧', 'AND', 'P & Q', 'Both are true'], ['∨', 'OR', 'P | Q', 'At least one is true'], ['→', 'IMPLIES', 'P -> Q', 'P is false or Q is true'], ['↔', 'IFF', 'P <-> Q', 'Both have the same value']].map(row => <tr key={row[0]}>{row.map((cell, i) => <td key={i}>{i === 0 || i === 2 ? <code>{cell}</code> : cell}</td>)}</tr>)}</tbody></table></div><p className="small-muted">Precedence: ¬ → ∧ → ∨ → implication → biconditional.<br />Use parentheses for grouping. P → Q → R means P → (Q → R).</p></div><div className="panel equivalence-panel"><span className="step-icon"><CheckCheck size={23} /></span><h3>Different form. Same meaning?</h3><p>Compare two formulas across every assignment.</p><form onSubmit={e => { e.preventDefault(); try { setComparison(compareFormulas(left, right)); setCompared(left + '\n' + right); setComparisonError(''); } catch (err) { setComparisonError((err as Error).message); setComparison(null); } }}><label htmlFor="formula-a" className="field-label">FORMULA A</label><input id="formula-a" className="formula-input" value={left} maxLength={500} onChange={e => setLeft(e.target.value)} /><label htmlFor="formula-b" className="field-label">FORMULA B</label><input id="formula-b" className="formula-input" value={right} maxLength={500} onChange={e => setRight(e.target.value)} /><button className="button button-primary" type="submit">Check equivalence <ArrowRight size={16} /></button></form>{comparisonError && <div className="error-message" role="alert">{comparisonError}</div>}{comparison && <div className={'comparison-result ' + (comparison.equivalent ? 'equivalent' : '')} role="status"><strong>{compared !== left + '\n' + right ? 'Formulas changed—compare again.' : comparison.equivalent ? 'Logically equivalent.' : 'Not equivalent.'}</strong><p>{comparison.equivalent ? `The same truth value in all ${comparison.total} assignments.` : `Different in ${comparison.differences.length} of ${comparison.total} assignments. Example: ${Object.entries(comparison.differences[0]).map(([key, value]) => `${key} = ${value}`).join(', ')}.`}</p></div>}</div></div></section>}
    {section === 'tools' && search && <p className="no-search-results">Clear your search to explore the connective reference and equivalence checker.</p>}
    <div className="library-bottom"><Lightbulb size={21} /><p>The best way to understand a rule is to experiment with it.</p><a className="text-link" href="#analyzer">Back to the lab <ChevronRight size={16} /></a></div>
  </div>;
}
