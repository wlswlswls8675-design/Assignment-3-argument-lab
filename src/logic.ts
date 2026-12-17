export type Node = { kind: 'variable'; name: string } | { kind: 'not'; child: Node } | { kind: 'and' | 'or' | 'implies' | 'iff'; left: Node; right: Node };
export type Assignment = Record<string, boolean>;
type Token = { value: string; position: number };
export type Classification = 'Tautology' | 'Contradiction' | 'Contingent';
export type TruthRow = { assignment: Assignment; premises: boolean[]; conclusion: boolean; satisfies: boolean; counterexample: boolean };
export type Suggestion = { formula: string; models: number };
export type Pattern = { name: string; valid: boolean; explanation: string };
export type Analysis = {
  variables: string[]; rows: TruthRow[]; valid: boolean; consistent: boolean;
  satisfying: number; counterexamples: TruthRow[]; classifications: Classification[];
  suggestions: Suggestion[]; redundant: number[]; fallacy: string | null; pattern: Pattern | null;
};

const aliases: Record<string, string> = { '¬': '!', '~': '!', NOT: '!', '∧': '&', '&&': '&', AND: '&', '∨': '|', '||': '|', OR: '|', '→': '->', '=>': '->', '↔': '<->', '<=>': '<->', IFF: '<->' };

export function parse(input: string): Node {
  if (!input.trim()) throw new Error('Enter a formula, such as P → Q.');
  if (input.length > 500) throw new Error('Keep each formula under 500 characters.');
  const tokens: Token[] = [];
  const pattern = /\s+|<->|<=>|->|=>|&&|\|\||[A-Za-z][A-Za-z0-9_]*|[!~¬&∧|∨→↔()]/gy;
  let position = 0;
  while (position < input.length) {
    pattern.lastIndex = position;
    const match = pattern.exec(input);
    if (!match) throw new Error(`Unexpected “${input[position]}” at character ${position + 1}. Use variables and logical operators.`);
    if (match[0].trim()) tokens.push({ value: aliases[match[0].toUpperCase()] ?? match[0].toUpperCase(), position });
    position = pattern.lastIndex;
  }
  let index = 0;
  const peek = () => tokens[index]?.value;
  const consume = (value: string) => { if (peek() === value) { index++; return true; } return false; };
  const atom = (): Node => {
    if (consume('!')) return { kind: 'not', child: atom() };
    if (consume('(')) {
      const node = iff();
      if (!consume(')')) throw new Error('Missing a closing parenthesis “)”.');
      return node;
    }
    const token = tokens[index++];
    if (!token) throw new Error('This formula is incomplete. Add a variable after the operator.');
    if (!/^[A-Z][A-Z0-9_]*$/.test(token.value)) throw new Error(`Expected a variable at character ${token.position + 1}, found “${token.value}”.`);
    return { kind: 'variable', name: token.value };
  };
  const and = (): Node => { let node = atom(); while (consume('&')) node = { kind: 'and', left: node, right: atom() }; return node; };
  const or = (): Node => { let node = and(); while (consume('|')) node = { kind: 'or', left: node, right: and() }; return node; };
  const implies = (): Node => { const left = or(); return consume('->') ? { kind: 'implies', left, right: implies() } : left; };
  const iff = (): Node => { let node = implies(); while (consume('<->')) node = { kind: 'iff', left: node, right: implies() }; return node; };
  const result = iff();
  if (index < tokens.length) throw new Error(`Unexpected “${tokens[index].value}” at character ${tokens[index].position + 1}. Check for a missing operator or extra parenthesis.`);
  return result;
}

export function evaluate(node: Node, assignment: Assignment): boolean {
  switch (node.kind) {
    case 'variable': return assignment[node.name];
    case 'not': return !evaluate(node.child, assignment);
    case 'and': return evaluate(node.left, assignment) && evaluate(node.right, assignment);
    case 'or': return evaluate(node.left, assignment) || evaluate(node.right, assignment);
    case 'implies': return !evaluate(node.left, assignment) || evaluate(node.right, assignment);
    case 'iff': return evaluate(node.left, assignment) === evaluate(node.right, assignment);
  }
}

function variablesIn(node: Node): string[] {
  if (node.kind === 'variable') return [node.name];
  if (node.kind === 'not') return variablesIn(node.child);
  return [...variablesIn(node.left), ...variablesIn(node.right)];
}

export function assignmentsFor(nodes: Node[]): { variables: string[]; assignments: Assignment[] } {
  const variables = [...new Set(nodes.flatMap(variablesIn))].sort();
  if (variables.length > 10) throw new Error(`Found ${variables.length} variables. This lab supports up to 10 distinct variables per analysis.`);
  const assignments = Array.from({ length: 2 ** variables.length }, (_, row) => Object.fromEntries(variables.map((variable, i) => [variable, Boolean(row & (1 << (variables.length - i - 1)))])));
  return { variables, assignments };
}

export function classify(values: boolean[]): Classification {
  return values.every(Boolean) ? 'Tautology' : values.some(Boolean) ? 'Contingent' : 'Contradiction';
}

function detectPattern(premises: Node[], conclusion: Node, valid: boolean, consistent: boolean): Pattern | null {
  if (premises.length !== 2 || !consistent) return null;
  const same = (a: Node, b: Node) => JSON.stringify(a) === JSON.stringify(b);
  const neg = (a: Node, b: Node) => a.kind === 'not' && same(a.child, b);
  const match = (name: string, expectedValid: boolean, explanation: string): Pattern | null => valid === expectedValid ? { name, valid, explanation } : null;
  for (const [first, second] of [[premises[0], premises[1]], [premises[1], premises[0]]]) {
    if (first.kind === 'implies') {
      if (same(second, first.left) && same(conclusion, first.right)) return match('Modus Ponens', true, 'The antecedent holds, so the implication requires the consequent.');
      if (neg(second, first.right) && neg(conclusion, first.left)) return match('Modus Tollens', true, 'If the consequent is false, the antecedent cannot be true under the implication.');
      if (same(second, first.right) && same(conclusion, first.left)) return match('Affirming the Consequent', false, 'The implication states that the antecedent is sufficient for the consequent; the consequent can be true while the antecedent is false.');
      if (neg(second, first.left) && neg(conclusion, first.right)) return match('Denying the Antecedent', false, 'The antecedent being false does not force the consequent to be false.');
      if (second.kind === 'implies' && conclusion.kind === 'implies' && same(first.right, second.left) && same(conclusion.left, first.left) && same(conclusion.right, second.right)) return match('Hypothetical Syllogism', true, 'The two implications form a chain from the first antecedent to the last consequent.');
      if (second.kind === 'implies' && conclusion.kind === 'implies' && same(second.right, first.left) && same(conclusion.left, second.left) && same(conclusion.right, first.right)) return match('Hypothetical Syllogism', true, 'The two implications form a chain from the first antecedent to the last consequent.');
    }
    if (first.kind === 'or' && ((neg(second, first.left) && same(conclusion, first.right)) || (neg(second, first.right) && same(conclusion, first.left)))) return match('Disjunctive Syllogism', true, 'At least one disjunct is true; ruling out one leaves the other.');
  }
  return null;
}

export function analyze(premiseInputs: string[], conclusionInput: string): Analysis {
  if (premiseInputs.length > 12) throw new Error('Use at most 12 premises per argument.');
  const premises = premiseInputs.map((input, i) => { try { return parse(input); } catch (error) { throw new Error(`Premise ${i + 1}: ${(error as Error).message}`); } });
  let conclusion: Node;
  try { conclusion = parse(conclusionInput); } catch (error) { throw new Error(`Conclusion: ${(error as Error).message}`); }
  const { variables, assignments } = assignmentsFor([...premises, conclusion]);
  const rows = assignments.map(assignment => {
    const values = premises.map(premise => evaluate(premise, assignment));
    const result = evaluate(conclusion, assignment);
    const satisfies = values.every(Boolean);
    return { assignment, premises: values, conclusion: result, satisfies, counterexample: satisfies && !result };
  });
  const counterexamples = rows.filter(row => row.counterexample);
  const satisfying = rows.filter(row => row.satisfies).length;
  const valid = counterexamples.length === 0;
  const pattern = detectPattern(premises, conclusion, valid, satisfying > 0);
  const suggestions: Suggestion[] = [];
  if (!valid && satisfying > 0) {
    const candidates = variables.flatMap(v => [v, `¬${v}`]);
    const literals = [...candidates];
    for (const a of literals) for (const b of literals) {
      if (a.replace('¬', '') !== b.replace('¬', '')) candidates.push(`${a} → ${b}`);
    }
    const seen = new Set<string>();
    candidates.sort((a, b) => a.length - b.length || a.localeCompare(b));
    for (const formula of candidates) {
      const node = parse(formula);
      const values = rows.map(row => evaluate(node, row.assignment));
      if (values.every((value, i) => value === rows[i].conclusion)) continue;
      if (rows.every((row, i) => !row.satisfies || values[i])) continue;
      const models = rows.filter((row, i) => row.satisfies && values[i]).length;
      if (models === 0 || rows.some((row, i) => row.counterexample && values[i])) continue;
      const key = values.map(Number).join('');
      if (seen.has(key)) continue;
      seen.add(key);
      suggestions.push({ formula, models });
    }
    suggestions.sort((a, b) => a.formula.length - b.formula.length || a.formula.localeCompare(b.formula));
  }
  const redundant = valid ? premises.flatMap((_, index) => rows.every(row => !row.premises.filter((_, i) => i !== index).every(Boolean) || row.conclusion) ? [index] : []) : [];
  return { variables, rows, valid, consistent: satisfying > 0, satisfying, counterexamples, suggestions: suggestions.slice(0, 6), redundant,
    classifications: [...premises, conclusion].map(node => classify(assignments.map(row => evaluate(node, row)))),
    fallacy: pattern && !pattern.valid ? pattern.name.replace('Consequent', 'consequent').replace('Antecedent', 'antecedent') : null, pattern };
}

export function compareFormulas(left: string, right: string) {
  const a = parse(left), b = parse(right);
  const { assignments, variables } = assignmentsFor([a, b]);
  const differences = assignments.filter(row => evaluate(a, row) !== evaluate(b, row));
  return { equivalent: differences.length === 0, differences, variables, total: assignments.length };
}

export const pretty = (text: string) => text.replace(/<->|<=>/g, '↔').replace(/->|=>/g, '→').replace(/&&|&/g, '∧').replace(/\|\||\|/g, '∨').replace(/!|~/g, '¬');
