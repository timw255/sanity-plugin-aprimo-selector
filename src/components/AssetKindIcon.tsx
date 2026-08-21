import type { ComponentType } from "react";
import {
  CodeIcon,
  DocumentIcon,
  DocumentPdfIcon,
  DocumentSheetIcon,
  DocumentVideoIcon,
  DocumentWordIcon,
  DocumentZipIcon,
  ImageIcon,
  PlayIcon,
  PresentationIcon,
} from "@sanity/icons";
import type { AssetKind } from "../lib/mediaType";

/**
 * The glyph shown in place of a thumbnail.
 *
 * Files a browser cannot draw -- PDFs, video, archives -- get a type icon
 * rather than the broken-image glyph an `<img>` would produce.
 */
const ICONS: Record<AssetKind, ComponentType> = {
  archive: DocumentZipIcon,
  audio: PlayIcon,
  code: CodeIcon,
  document: DocumentWordIcon,
  file: DocumentIcon,
  image: ImageIcon,
  pdf: DocumentPdfIcon,
  presentation: PresentationIcon,
  spreadsheet: DocumentSheetIcon,
  video: DocumentVideoIcon,
};

export function AssetKindIcon({ kind }: { kind: AssetKind }) {
  const Icon = ICONS[kind];
  return <Icon />;
}
