export const examples = [
  { name: 'Modus ponens', label: 'A classic, valid inference', premises: ['P → Q', 'P'], conclusion: 'Q', category: 'Valid argument', description: 'If it rains, the ground gets wet. It rains. Therefore, the ground gets wet.' },
  { name: 'Affirming the consequent', label: 'Find the missing assumption', premises: ['P → Q', 'Q'], conclusion: 'P', category: 'Formal fallacy', description: 'If it rains, the ground gets wet. The ground is wet. Does that mean it rained?' },
  { name: 'Modus tollens', label: 'Reason backward, carefully', premises: ['P → Q', '¬Q'], conclusion: '¬P', category: 'Valid argument', description: 'If it rains, the ground gets wet. The ground is not wet. Therefore, it did not rain.' },
  { name: 'Inconsistent premises', label: 'When premises cannot coexist', premises: ['P', '¬P'], conclusion: 'Q', category: 'Inconsistency', description: 'The premises claim both P and not P. No possible assignment makes them true together.' },
  { name: 'Hypothetical syllogism', label: 'Connect a chain of implications', premises: ['P → Q', 'Q → R'], conclusion: 'P → R', category: 'Valid argument', description: 'If P implies Q, and Q implies R, then P implies R.' },
  { name: 'Denying the antecedent', label: 'Another tempting misstep', premises: ['P → Q', '¬P'], conclusion: '¬Q', category: 'Formal fallacy', description: 'If it rains, the ground gets wet. It did not rain. The ground could still be wet.' },
  { name: 'Disjunctive syllogism', label: 'Rule out an alternative', premises: ['P ∨ Q', '¬P'], conclusion: 'Q', category: 'Valid argument', description: 'At least one of P or Q is true. P is false. Therefore, Q must be true.' },
];
export type Example = typeof examples[number];
