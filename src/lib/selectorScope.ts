/**
 * What the Content Selector is allowed to show, resolved from the plugin's
 * Studio-wide settings and an individual field's own.
 *
 * Expressions are combined rather than overridden, so a field narrows within
 * the Studio-wide rule instead of replacing it. Facets are presentation rather
 * than scope, so a field simply replaces them.
 *
 * Both values are developer-authored in `sanity.config.ts` and the schema, and
 * Aprimo enforces each user's own permissions server-side regardless, so this
 * is scoping rather than access control -- parenthesising is about not mangling
 * a legitimate expression, not about defending against a hostile one.
 */

/**
 * Restricts the selector to records with an active Public Link.
 *
 * Aprimo specifies this alongside `singlerendition`, and it also makes the
 * browse list self-consistent: everything shown is something this plugin can
 * reference.
 */
export const HAS_PUBLIC_URI = "latestversionofmasterfile.haspublicuri = true";

export interface SelectorScope {
  limitingSearchExpression: string;
  facets: string[];
}

export interface ScopeSource {
  limitingSearchExpression?: string;
  /** Accepted as a list or as the comma-separated form a schema often uses. */
  facets?: string | string[];
}

export interface ResolvedScope {
  scope: SelectorScope;
  /**
   * Expressions dropped because their own parentheses are unbalanced, so the
   * caller can say so rather than silently narrowing to something else.
   */
  rejected: string[];
}

/** Splits a comma-separated facet list, ignoring blanks. */
export function parseFacets(facets: string | string[] | undefined): string[] {
  if (Array.isArray(facets)) return facets.map((f) => f.trim()).filter(Boolean);
  return (facets ?? "")
    .split(",")
    .map((facet) => facet.trim())
    .filter(Boolean);
}

/**
 * Whether every parenthesis in an Aprimo search expression is closed.
 *
 * Parentheses inside single-quoted literals are text, not grouping --
 * `Title = 'Q1 (draft)'` is balanced by Aprimo's reckoning and must not be
 * rejected. Aprimo escapes a quote inside a literal by doubling it, which this
 * scanner handles by simply toggling twice and staying inside the literal.
 */
export function isBalanced(expression: string): boolean {
  let depth = 0;
  let inLiteral = false;

  for (const character of expression) {
    if (character === "'") {
      inLiteral = !inLiteral;
      continue;
    }
    if (inLiteral) continue;
    if (character === "(") depth += 1;
    if (character === ")") {
      depth -= 1;
      // A closer arriving first cannot be repaired by anything later.
      if (depth < 0) return false;
    }
  }

  return depth === 0 && !inLiteral;
}

/**
 * Wraps a configured expression so the public-link requirement always holds.
 *
 * Lives here rather than at the call site so the composition is covered by the
 * same tests as the combining below -- a test that re-implements this wrapping
 * proves nothing about it.
 */
export function withPublicLinkFilter(expression: string): string {
  return expression ? `${HAS_PUBLIC_URI} AND (${expression})` : HAS_PUBLIC_URI;
}

export function resolveSelectorScope(
  studio: ScopeSource,
  field: ScopeSource,
): ResolvedScope {
  const candidates = [
    studio.limitingSearchExpression?.trim(),
    field.limitingSearchExpression?.trim(),
  ].filter((expression): expression is string => Boolean(expression));

  // An expression with a stray ")" would close the wrapper early and leave the
  // other side's restrictions dangling -- and on the wrong side of an OR, that
  // silently widens what the selector reaches. Dropping it is the safe
  // failure, and the caller reports what it dropped.
  const rejected = candidates.filter((expression) => !isBalanced(expression));
  const accepted = candidates.filter(isBalanced);

  const fieldFacets = parseFacets(field.facets);

  return {
    scope: {
      // Each is parenthesised so an expression containing OR cannot swallow
      // the other's terms.
      limitingSearchExpression: accepted
        .map((expression) => `(${expression})`)
        .join(" AND "),
      facets: fieldFacets.length ? fieldFacets : parseFacets(studio.facets),
    },
    rejected,
  };
}
