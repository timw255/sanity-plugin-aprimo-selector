import type { ScopeSource } from "./lib/selectorScope";

/**
 * Studio-wide settings, passed once where the plugin is registered.
 *
 * A Studio is configured in `sanity.config.ts`, so these are passed as
 * arguments there. Per-field narrowing lives in a field's `options.aprimo`;
 * see `fieldOptions.ts`.
 */
export interface AprimoPluginConfig extends ScopeSource {
  /**
   * Aprimo tenant subdomain, e.g. "contoso" for contoso.dam.aprimo.com.
   * See `lib/environment.ts` -- this one is security-critical.
   */
  environment: string;
  /** Restricts what the Content Selector will show, in Aprimo search syntax. */
  limitingSearchExpression?: string;
  /** Facet identifiers for the selector's filter rail, as a list or CSV. */
  facets?: string | string[];
  /**
   * Title shown at the top of the Aprimo selector window.
   * @defaultValue "Select Aprimo content"
   */
  selectorTitle?: string;
  /**
   * Label on the selector's confirm button.
   * @defaultValue "Add to Sanity"
   */
  selectorAcceptLabel?: string;
}

export const DEFAULT_SELECTOR_TITLE = "Select Aprimo content";
export const DEFAULT_SELECTOR_ACCEPT = "Add to Sanity";
