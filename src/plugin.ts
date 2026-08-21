import { definePlugin } from "sanity";
import type { AprimoPluginConfig } from "./config";
import { createAprimoInputResolver } from "./inputs/resolveInput";
import { aprimoAssetType } from "./schema/aprimoAssetType";

/**
 * Registers the Aprimo asset type and the inputs that fill it in.
 *
 * The configuration is closed over rather than put in a Studio-wide context:
 * a workspace gets its own plugin instance, so two workspaces can point at two
 * Aprimo tenants without either one leaking into the other.
 *
 * ```ts
 * // sanity.config.ts
 * export default defineConfig({
 *   plugins: [aprimoPlugin({environment: 'contoso'})],
 * })
 * ```
 */
export const aprimoPlugin = definePlugin<AprimoPluginConfig>((config) => ({
  name: "sanity-plugin-aprimo-selector",
  schema: {
    types: [aprimoAssetType],
  },
  form: {
    components: {
      input: createAprimoInputResolver(config),
    },
  },
}));
