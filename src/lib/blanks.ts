const pattern = /\[([^[\]\n]{2,80})\]/g;

/** The different [blanks] in a prompt, in the order they appear. */
export function findBlanks(prompt: string) {
  return [...new Set([...prompt.matchAll(pattern)].map((match) => match[1]))];
}

/** Replace the blanks that have a value. Empty ones keep their brackets, so they stay easy to spot. */
export function fillBlanks(prompt: string, values: Record<string, string>) {
  return prompt.replace(pattern, (whole, name: string) => values[name]?.trim() || whole);
}
