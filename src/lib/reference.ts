/**
 * The shape stored for an Aprimo selection.
 *
 * Every item references Aprimo: the plugin stores a public CDN URI and never
 * copies a file, so the DAM stays the system of record.
 */

/** The schema type the plugin registers. */
export const APRIMO_ASSET_TYPE = "aprimoAsset";

export interface AprimoAssetValue {
  _type?: string;
  /** Present when the value is an array member; the plugin preserves it. */
  _key?: string;
  /** Aprimo record ID. */
  aprimoId: string;
  title: string;
  /** Rendition the editor selected, when Aprimo returned one. */
  renditionId?: string;
  /** Aprimo public CDN URI, readable by anyone holding it. */
  publicUri: string;
  /** ISO timestamp of when the item was added. */
  selectedAt: string;
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

/**
 * Every field is checked, not just the container.
 *
 * These values are read back from arbitrary documents -- written by an import,
 * a client script, an older version of this plugin, or by hand. A non-string
 * `title` would otherwise reach React as a child and throw during render,
 * blanking the whole input including its own remove control.
 */
export function isAprimoAssetValue(value: unknown): value is AprimoAssetValue {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    isString(candidate.aprimoId) &&
    isString(candidate.title) &&
    isString(candidate.publicUri) &&
    isString(candidate.selectedAt) &&
    (candidate.renditionId === undefined || isString(candidate.renditionId))
  );
}

/**
 * A key for a new array member.
 *
 * Sanity identifies array items by `_key` rather than by position, and refuses
 * to patch an array whose members lack one. `crypto` is present in every
 * browser the Studio runs in; the fallback exists for a jsdom-style test
 * environment rather than for a real editor.
 */
export function randomKey(): string {
  const bytes = new Uint8Array(8);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}
