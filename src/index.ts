// Side-effect import: merges `options.aprimo` into the Studio's schema
// types, so a consumer can declare it without augmenting anything.
import "./augmentations";

export { aprimoPlugin } from "./plugin";
export { aprimoAssetType } from "./schema/aprimoAssetType";

export {
  DEFAULT_SELECTOR_ACCEPT,
  DEFAULT_SELECTOR_TITLE,
  type AprimoPluginConfig,
} from "./config";

export {
  APRIMO_ASSET_TYPE,
  isAprimoAssetValue,
  type AprimoAssetValue,
} from "./lib/reference";

export type { AprimoFieldOptions } from "./lib/fieldOptions";
export type { ScopeSource, SelectorScope } from "./lib/selectorScope";

/**
 * Presentation helpers, exported because a front end usually needs the same
 * two answers this plugin does: what to call a file, and whether a browser
 * will draw it.
 */
export {
  assetKindFor,
  fileNameFromUrl,
  isDisplayableImage,
  thumbnailSrc,
  type AssetKind,
} from "./lib/mediaType";
