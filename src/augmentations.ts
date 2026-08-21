import type { AprimoFieldOptions } from "./lib/fieldOptions";

/**
 * Teaches the Studio's own types about `options.aprimo`.
 *
 * Sanity types a field's `options` per schema type, so without this a schema
 * written in TypeScript rejects the very option this plugin documents. Merging
 * the declaration here means a consumer gets it simply by importing the
 * plugin -- no augmentation of their own to copy in.
 *
 * The object type does not need it: it is recognised by name, and narrowing it
 * further happens on the array or field that holds it.
 */
declare module "sanity" {
  export interface StringOptions {
    /** Renders this field with the Aprimo selector; see `AprimoFieldOptions`. */
    aprimo?: AprimoFieldOptions;
  }

  export interface ArrayOptions {
    /** Renders this field with the Aprimo selector; see `AprimoFieldOptions`. */
    aprimo?: AprimoFieldOptions;
  }

  export interface ObjectOptions {
    /** Narrows what the selector may show for this field. */
    aprimo?: AprimoFieldOptions;
  }
}

export {};
