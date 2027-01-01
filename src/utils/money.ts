/** Reads an amount such as "Item total: $29.99" as a number. */
export function parseMoney(text: string): number {
  const match = /\$(\d+(?:\.\d+)?)\s*$/.exec(text);
  if (!match) throw new Error(`No dollar amount found in "${text}"`);
  return Number(match[1]);
}
