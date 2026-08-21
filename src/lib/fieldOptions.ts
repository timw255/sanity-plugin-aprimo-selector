import type { ScopeSource } from "./selectorScope";

/**
 * A field's own Aprimo settings, read from `options.aprimo` in the schema.
 *
 * `true` opts a plain string or string-array field into the Aprimo input
 * without narrowing anything. An object narrows the Studio-wide scope; see
 * `resolveSelectorScope`.
 */
export type AprimoFieldOptions = boolean | ScopeSource;

export interface FieldOptionState {
  /** Whether this field asked for the Aprimo input at all. */
  enabled: boolean;
  /** What the field contributes to the selector scope. */
  source: ScopeSource;
}

const NOTHING: ScopeSource = {};

/**
 * Reads a schema type's `options`, which is `unknown` as far as the form
 * runtime is concerned -- the plugin's resolver sees every input in the
 * Studio, so this has to tolerate any shape without throwing.
 */
export function readFieldOptions(options: unknown): FieldOptionState {
  if (typeof options !== "object" || options === null) {
    return { enabled: false, source: NOTHING };
  }

  const aprimo = (options as { aprimo?: unknown }).aprimo;

  if (aprimo === true) return { enabled: true, source: NOTHING };
  if (!aprimo || typeof aprimo !== "object") {
    return { enabled: false, source: NOTHING };
  }

  const { limitingSearchExpression, facets } = aprimo as ScopeSource;
  return {
    enabled: true,
    source: {
      limitingSearchExpression:
        typeof limitingSearchExpression === "string"
          ? limitingSearchExpression
          : undefined,
      facets:
        typeof facets === "string" || Array.isArray(facets)
          ? facets
          : undefined,
    },
  };
}
