import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  platform: "browser",
  dts: true,
  clean: true,
  sourcemap: true,
  deps: {
    // Everything declared in `dependencies` or `peerDependencies` stays an
    // import. Bundling a second copy of React or the Studio form runtime would
    // break hooks and every Studio context; bundling `aprimo-js` would just
    // duplicate a package npm already installs.
    neverBundle: true,
  },
});
