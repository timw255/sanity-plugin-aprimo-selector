/**
 * The one thing the plugin needs to know about a schema type, expressed
 * without importing the Studio's type definitions -- so it stays testable and
 * survives the shape changing between Studio majors.
 */
export interface NamedType {
  name?: string;
  type?: unknown;
  jsonType?: string;
}

/**
 * Whether a type is, or is derived from, a named type.
 *
 * A field declared as `{type: 'aprimoAsset'}` is named after the *field*, with
 * the Aprimo type one link up the chain, so comparing `name` alone would miss
 * every real usage.
 */
export function extendsType(schemaType: unknown, name: string): boolean {
  let current = schemaType as NamedType | undefined;
  let guard = 0;

  // A malformed schema could in principle cycle; 32 is far past any real
  // inheritance depth and costs nothing.
  while (current && guard < 32) {
    if (current.name === name) return true;
    current = current.type as NamedType | undefined;
    guard += 1;
  }

  return false;
}
