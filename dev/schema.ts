import { defineArrayMember, defineField, defineType } from "sanity";
import { APRIMO_ASSET_TYPE } from "../src";

/** Only records whose master file is a PDF. */
const PDFS = "LatestVersionOfMasterFile.Extension = 'pdf'";

/** Only records whose master file is a PNG. */
const PNGS = "LatestVersionOfMasterFile.Extension = 'png'";

/**
 * One document showing each shape the plugin supports, pointed at a different
 * slice of the DAM.
 *
 * The expressions live on the fields rather than on the plugin because a field
 * *narrows* what the plugin allows -- a restrictive Studio-wide expression
 * would compose with the ones below into something that matches nothing.
 * Studio-wide scope here is facets, which replace rather than narrow.
 *
 * Both expressions use system properties. A user-defined field is referenced
 * by its label, and a tenant with two fields sharing one label makes the
 * expression ambiguous -- Aprimo rejects it rather than picking one.
 */
const campaign = defineType({
  name: "campaign",
  title: "Campaign",
  type: "document",
  fields: [
    defineField({
      name: "title",
      type: "string",
      validation: (rule) => rule.required(),
    }),

    // Unrestricted: the whole DAM, within whatever the plugin allows.
    defineField({
      name: "hero",
      title: "Hero image",
      type: APRIMO_ASSET_TYPE,
    }),

    defineField({
      name: "gallery",
      title: "Gallery",
      type: "array",
      of: [defineArrayMember({ type: APRIMO_ASSET_TYPE })],
    }),

    defineField({
      name: "logo",
      title: "Logo",
      type: "string",
      // `facets` is accepted here too, and replaces the Studio-wide list
      // rather than adding to it. Left unset so every selector in this demo
      // shows the tenant's own default filters.
      options: { aprimo: { limitingSearchExpression: PNGS } },
    }),

    defineField({
      name: "downloads",
      title: "Downloads",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: { aprimo: { limitingSearchExpression: PDFS } },
    }),

    defineField({
      name: "notes",
      title: "Notes",
      type: "text",
    }),
  ],
  preview: {
    select: { title: "title", media: "hero.publicUri" },
  },
});

export const schemaTypes = [campaign];
