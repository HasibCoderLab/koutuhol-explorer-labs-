const JSON_LD_ESCAPE_MAP: Record<string, string> = {
  "<": "\\u003c",
  ">": "\\u003e",
  "&": "\\u0026",
  "\u2028": "\\u2028",
  "\u2029": "\\u2029",
};

/**
 * Serializes JSON-LD for a <script type="application/ld+json"> tag.
 * Escapes characters that could break out of the script element or break
 * JavaScript parsing when embedded in HTML.
 */
export function serializeJsonLd(data: unknown): string {
  return (JSON.stringify(data) ?? "{}").replace(/[<>&\u2028\u2029]/g, (char) => {
    return JSON_LD_ESCAPE_MAP[char] ?? char;
  });
}
