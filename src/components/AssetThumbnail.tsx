import { useState } from "react";
import { Card, Flex, Text } from "@sanity/ui";
import {
  assetKindFor,
  fileNameFromUrl,
  isDisplayableImage,
  thumbnailSrc,
} from "../lib/mediaType";
import { AssetKindIcon } from "./AssetKindIcon";

export interface AssetThumbnailProps {
  publicUri: string;
  /** Rendered edge length, in pixels. */
  size?: number;
}

/**
 * A preview square for one referenced file.
 *
 * Two reasons to draw an icon instead of the file: the format is one no
 * browser renders inline -- a PDF handed to an `<img>` produces the
 * broken-image glyph -- or the link no longer resolves, which happens when a
 * public link is revoked in Aprimo or its CDN path rotates.
 */
export function AssetThumbnail({ publicUri, size = 47 }: AssetThumbnailProps) {
  const fileName = fileNameFromUrl(publicUri);
  const [failed, setFailed] = useState(false);
  const showImage = isDisplayableImage(fileName) && !failed;

  return (
    <Card
      radius={2}
      tone="transparent"
      overflow="hidden"
      style={{ width: size, height: size, flex: "none" }}
    >
      {showImage ? (
        <img
          alt=""
          src={thumbnailSrc(publicUri)}
          width={size}
          height={size}
          onError={() => setFailed(true)}
          style={{ objectFit: "cover", display: "block" }}
        />
      ) : (
        <Flex align="center" justify="center" style={{ height: "100%" }}>
          <Text muted size={2}>
            <AssetKindIcon kind={assetKindFor(fileName)} />
          </Text>
        </Flex>
      )}
    </Card>
  );
}
