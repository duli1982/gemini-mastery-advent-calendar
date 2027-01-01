const pattern = /\[([^[\]\n]{2,80})\]/g;

/**
 * Blanks that stand for a document, table or set of notes. People add these in their Google tool.
 * Any other blank is a short detail that gets its own box.
 */
export const materialBlanks = new Set([
  'applicable approved handling guidance',
  'approved change brief',
  'approved facts',
  'approved role and team instructions',
  'approved role description',
  'approved task criteria',
  'background notes',
  'baseline',
  'checked comparison',
  'checked fact sheet',
  'checked register',
  'checked requirements',
  'checked table',
  'completed measurement sheet',
  'confirmed agreements',
  'confirmed commitments',
  'confirmed criteria',
  'confirmed log',
  'confirmed source map',
  'current procedure',
  'current process',
  'decision brief',
  'definitions',
  'draft',
  'draft email',
  'draft figures',
  'draft sections or versions',
  'exception rules',
  'expert notes',
  'first-week plan',
  'incident notes',
  'intake notes',
  'metric definitions',
  'option figures',
  'original data and definitions',
  'original invoice extract',
  'permitted meeting notes',
  'permitted source information',
  'procedure and practice package',
  'register',
  'reviewed brief',
  'reviewed messages',
  'reviewed queue',
  'reviewed update',
  'source evidence and constraints',
  'source figures',
  'source material',
  'supplied sources',
  'the output template',
  'validated copy',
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
