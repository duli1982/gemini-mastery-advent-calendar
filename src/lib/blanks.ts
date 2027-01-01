const pattern = /\[([^[\]\n]{2,80})\]/g;

/**
 * Blanks that stand for a document, table or set of notes. People add these in their Google tool.
 * Any other blank is a short detail that gets its own box.
 */
export const materialBlanks = new Set([
  'actual observations',
  'applicable approved handling guidance',
  'approved change brief',
  'approved facts',
  'approved procedure',
  'approved role and team instructions',
  'approved role description',
  'approved task criteria',
  'background notes',
  'baseline',
  'baseline and trial observations',
  'baseline observations',
  'checked brief',
  'checked comparison',
  'checked fact sheet',
  'checked metrics',
  'checked register',
  'checked requirements',
  'checked table',
  'completed measurement sheet',
  'confirmed agreements',
  'confirmed commitments',
  'confirmed criteria',
  'confirmed log',
  'confirmed responsibilities',
  'confirmed source map',
  'current procedure',
  'current procedure and version',
  'current process',
  'decision brief',
  'definitions',
  'draft',
  'draft email',
  'draft figures',
  'draft sections or versions',
  'evidence and constraints',
  'exception rules',
  'expert notes',
  'first-week plan',
  'incident notes',
  'intake notes',
  'messages',
  'metric definitions',
  'observed events',
  'option figures',
  'original data and definitions',
  'original invoice extract',
  'permitted meeting notes',
  'permitted source information',
  'policy or procedure, version and effective date',
  'procedure and practice package',
  'register',
  'reviewed brief',
  'reviewed messages',
  'reviewed queue',
  'reviewed update',
  'saved methods',
  'selected action register',
  'selected sources',
  'source evidence and constraints',
  'source figures',
  'source material',
  'style rules',
  'supplied sources',
  'table and formulas',
  'table or range',
  'task descriptions',
  'the output template',
  'validated copy',
  'verified data',
]);

/** The different [blanks] in a prompt, in the order they appear. */
export function findBlanks(prompt: string) {
  return [...new Set([...prompt.matchAll(pattern)].map((match) => match[1]))];
}

/** Blanks split into short details to type and materials to attach. */
export function sortBlanks(prompt: string) {
  const blanks = findBlanks(prompt);
  return {
    details: blanks.filter((blank) => !materialBlanks.has(blank)),
    materials: blanks.filter((blank) => materialBlanks.has(blank)),
  };
}

/** Replace the blanks that have a value. Empty ones keep their brackets, so they stay easy to spot. */
export function fillBlanks(prompt: string, values: Record<string, string>) {
  return prompt.replace(pattern, (whole, name: string) => values[name]?.trim() || whole);
}
