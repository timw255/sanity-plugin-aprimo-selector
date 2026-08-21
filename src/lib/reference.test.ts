import { describe, expect, it } from "vitest";
import { isAprimoAssetValue, randomKey } from "./reference";

const valid = {
  aprimoId: "abc",
  title: "Product hero",
  publicUri: "https://cdn.test/hero.jpg",
  selectedAt: "2026-01-01T00:00:00.000Z",
};

describe("stored value", () => {
  it("accepts what the plugin writes", () => {
    expect(isAprimoAssetValue(valid)).toBe(true);
    expect(isAprimoAssetValue({ ...valid, renditionId: "r1" })).toBe(true);
    // Array members carry Sanity's own keys alongside the plugin's fields.
    expect(
      isAprimoAssetValue({ ...valid, _type: "aprimoAsset", _key: "k" }),
    ).toBe(true);
  });

  it("checks every field, not just the container", () => {
    // A non-string title reaches React as a child and throws during render,
    // blanking the input including its own remove control.
    expect(isAprimoAssetValue({ ...valid, title: 42 })).toBe(false);
    expect(isAprimoAssetValue({ ...valid, renditionId: 42 })).toBe(false);
    expect(isAprimoAssetValue({ ...valid, publicUri: undefined })).toBe(false);
    expect(isAprimoAssetValue(null)).toBe(false);
    expect(isAprimoAssetValue("junk")).toBe(false);
  });
});

describe("array keys", () => {
  it("does not repeat itself", () => {
    // Sanity identifies array members by _key; a collision makes two rows the
    // same row as far as every patch is concerned.
    const keys = new Set(Array.from({ length: 500 }, randomKey));
    expect(keys.size).toBe(500);
  });
});
