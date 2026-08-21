import { describe, expect, it } from "vitest";
import {
  assetKindFor,
  fileNameFromUrl,
  isDisplayableImage,
  thumbnailSrc,
} from "./mediaType";

describe("file names", () => {
  it("drops the query Aprimo CDN links carry", () => {
    // Keeping it would show in the card title and defeat the extension
    // lookup, turning an ordinary JPEG into a generic icon with no thumbnail.
    expect(fileNameFromUrl("https://cdn.test/a/hero.jpg?width=150")).toBe(
      "hero.jpg",
    );
    expect(fileNameFromUrl("https://cdn.test/a/hero.jpg#x")).toBe("hero.jpg");
  });

  it("decodes escapes, and survives one it cannot", () => {
    expect(fileNameFromUrl("https://cdn.test/product%20hero.jpg")).toBe(
      "product hero.jpg",
    );
    // A stray percent throws inside decodeURIComponent, and this runs during
    // render.
    expect(fileNameFromUrl("https://cdn.test/100%.png")).toBe("100%.png");
  });
});

describe("asset kinds", () => {
  it("names the type an icon should show", () => {
    expect(assetKindFor("a.pdf")).toBe("pdf");
    expect(assetKindFor("a.MP4")).toBe("video");
    expect(assetKindFor("a.xlsx")).toBe("spreadsheet");
  });

  it("falls back to the generic file icon rather than guessing", () => {
    expect(assetKindFor("a.indd")).toBe("file");
    expect(assetKindFor("noextension")).toBe("file");
  });

  it("separates image-ness from whether a browser will draw it", () => {
    // TIFF is an image and gets an image icon, but handing one to an <img>
    // produces the broken-image glyph the icon exists to avoid.
    expect(assetKindFor("a.tiff")).toBe("image");
    expect(isDisplayableImage("a.tiff")).toBe(false);
    expect(isDisplayableImage("a.jpg")).toBe(true);
  });
});

describe("thumbnails", () => {
  it("asks the CDN to resize rather than pulling the original", () => {
    const src = new URL(thumbnailSrc("https://cdn.test/a.jpg", 160));
    expect(src.searchParams.get("width")).toBe("160");
    expect(src.searchParams.get("fit")).toBe("bounds");
  });

  it("returns a URL it cannot parse untouched", () => {
    expect(thumbnailSrc("not a url")).toBe("not a url");
  });
});
