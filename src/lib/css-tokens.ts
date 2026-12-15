/**
 * Reads `--name: value;` custom properties from one rule block of a stylesheet, e.g. `.dark { … }`.
 * For build-time code that cannot use CSS variables (the Open Graph image renderer), so colours still
 * come from the theme tokens in `globals.css` instead of being repeated as literals.
 */
export function readCssTokens(css: string, selector: string): Record<string, string> {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const block = new RegExp(`(?:^|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`, "m").exec(css);
  if (!block) throw new Error(`No "${selector}" block in the stylesheet`);

  const tokens: Record<string, string> = {};
  for (const [, name, value] of block[1].matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) {
    tokens[name] = value.trim();
  }
  return tokens;
}
