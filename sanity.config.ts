import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { aprimoPlugin } from "./src";
import { schemaTypes } from "./dev/schema";

/**
 * A Studio for working on the plugin.
 *
 * It imports `./src` rather than the built package, so `npm run dev` picks up
 * a source edit without a build step. Nothing here ships: `files` in
 * package.json publishes `dist`, the README and the licence.
 */
export default defineConfig({
  name: "default",
  title: "Aprimo plugin development",

  projectId: process.env.SANITY_STUDIO_PROJECT_ID ?? "",
  dataset: process.env.SANITY_STUDIO_DATASET ?? "production",

  plugins: [
    structureTool(),
    aprimoPlugin({
      environment: process.env.SANITY_STUDIO_APRIMO_ENVIRONMENT ?? "",
      // Studio-wide scope, from `.env` so a tenant's own facet names and
      // search syntax can be tried without editing TypeScript. A real Studio
      // would write these literally here.
      limitingSearchExpression: process.env.SANITY_STUDIO_APRIMO_SEARCH,
      facets: process.env.SANITY_STUDIO_APRIMO_FACETS,
    }),
  ],

  schema: {
    types: schemaTypes,
  },
});
