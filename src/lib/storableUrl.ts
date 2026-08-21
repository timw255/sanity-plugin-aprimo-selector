/**
 * Whether a URL is safe to write into document content.
 *
 * Whatever is stored here is rendered by front ends this plugin never sees, so
 * a `javascript:` or `data:` URL arriving from the DAM must not be persisted --
 * it would be inert in the Studio but dangerous in a consumer that puts it in
 * an `href`, a CSS `url()`, or `window.open`.
 */
const ALLOWED_PROTOCOLS = new Set(["https:", "http:"]);

export function isStorableUrl(url: string): boolean {
  try {
    return ALLOWED_PROTOCOLS.has(new URL(url).protocol);
  } catch {
    return false;
  }
}
