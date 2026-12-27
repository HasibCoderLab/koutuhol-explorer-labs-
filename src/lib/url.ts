export function isSafeHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/** Allows internal paths, hashes, mailto and http(s); rejects javascript:/data: etc. */
export function isSafeHref(value: string | undefined): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  // Internal absolute path, but not protocol-relative ("//host" or "/\host").
  if (/^\/(?![/\\])/.test(trimmed) || trimmed.startsWith("#")) return true;

  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:" || url.protocol === "mailto:";
  } catch {
    return false;
  }
}

export function isExternalHttpHref(value: string): boolean {
  return /^https?:\/\//i.test(value.trim());
}
