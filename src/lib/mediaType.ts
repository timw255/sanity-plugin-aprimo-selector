/**
 * Filename, extension, and thumbnail handling for the display layer.
 *
 * Two separate questions are answered here, and conflating them is the mistake
 * worth avoiding: which icon represents a file, and whether a browser will
 * actually draw it inline. TIFF is an image and gets an image icon, but no
 * mainstream browser renders one in an `<img>`.
 */

/** Categories the card renders an icon for. */
export type AssetKind =
  | "archive"
  | "audio"
  | "code"
  | "document"
  | "file"
  | "image"
  | "pdf"
  | "presentation"
  | "spreadsheet"
  | "video";

const KIND_BY_EXTENSION: Record<string, AssetKind> = {
  jpg: "image",
  jpeg: "image",
  png: "image",
  gif: "image",
  webp: "image",
  avif: "image",
  svg: "image",
  tif: "image",
  tiff: "image",
  bmp: "image",
  heic: "image",
  pdf: "pdf",
  mp4: "video",
  webm: "video",
  mov: "video",
  avi: "video",
  mp3: "audio",
  wav: "audio",
  aac: "audio",
  zip: "archive",
  gz: "archive",
  rar: "archive",
  doc: "document",
  docx: "document",
  rtf: "document",
  txt: "document",
  ppt: "presentation",
  pptx: "presentation",
  key: "presentation",
  xls: "spreadsheet",
  xlsx: "spreadsheet",
  csv: "spreadsheet",
  json: "code",
  xml: "code",
  html: "code",
};

/**
 * Formats a browser will draw in an `<img>`.
 *
 * Narrower than "things with an image icon". TIFF, HEIC, and BMP are images
 * but are not reliably rendered, and handing one to an `<img>` produces the
 * broken-image glyph that using a type icon is meant to avoid.
 */
const RENDERABLE = new Set(["jpg", "jpeg", "png", "gif", "webp", "avif"]);

/**
 * The filename part of a URL.
 *
 * Query and fragment are dropped first. Aprimo CDN links routinely carry
 * `?width=...`, and keeping it would both show in the card title and defeat the
 * extension lookup -- turning an ordinary JPEG into a generic file icon with
 * no thumbnail.
 */
export function fileNameFromUrl(url: string): string {
  const withoutQuery = url.split(/[?#]/)[0] ?? url;
  const segment = withoutQuery.split("/").pop() || withoutQuery || url;
  try {
    return decodeURIComponent(segment);
  } catch {
    // A stray percent sign is enough to throw, and this runs during render.
    return segment;
  }
}

function extensionOf(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot === -1 ? "" : fileName.slice(dot + 1).toLowerCase();
}

/**
 * The icon category for a file. Defaults to `file`, the generic document
 * glyph, rather than claiming something more specific.
 */
export function assetKindFor(fileName: string): AssetKind {
  return KIND_BY_EXTENSION[extensionOf(fileName)] ?? "file";
}

/** Whether a browser can be expected to render this inline as a thumbnail. */
export function isDisplayableImage(fileName: string): boolean {
  return RENDERABLE.has(extensionOf(fileName));
}

/**
 * A CDN link asked to render at thumbnail scale.
 *
 * Aprimo serves a resize from the same URL, so a 40px preview does not pull
 * the full-size original. Requested larger than it is displayed, so the image
 * stays sharp on a high-density screen.
 */
export function thumbnailSrc(url: string, size = 160): string {
  try {
    const parsed = new URL(url);
    parsed.searchParams.set("width", String(size));
    parsed.searchParams.set("height", String(size));
    parsed.searchParams.set("fit", "bounds");
    return parsed.toString();
  } catch {
    return url;
  }
}
