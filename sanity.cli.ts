import { defineCliConfig } from "sanity/cli";

/**
 * The development Studio, not the plugin.
 *
 * `sanity dev` reads this to know which project to talk to. Values come from
 * `.env` -- see `.env.example` -- so nothing about a particular Sanity project
 * is committed here.
 */
export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET,
  },
});
