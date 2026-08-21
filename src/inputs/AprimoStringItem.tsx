import { Badge, Box, Button, Flex, Stack, Text } from "@sanity/ui";
import { LaunchIcon } from "@sanity/icons";
import { AssetThumbnail } from "../components/AssetThumbnail";
import { fileNameFromUrl } from "../lib/mediaType";

export interface AprimoStringItemProps {
  value: string;
}

/**
 * One row of a list of public CDN links.
 *
 * Replaces the text box Sanity would otherwise draw for a string member.
 * Only the row's contents: Sanity still draws the row itself, so
 * drag-to-reorder and the remove menu are its own.
 *
 * A string field stores the link and nothing else, so the filename is the only
 * label available.
 */
export function AprimoStringItem({ value }: AprimoStringItemProps) {
  const fileName = fileNameFromUrl(value);

  return (
    <Flex align="center" gap={3}>
      <AssetThumbnail publicUri={value} size={35} />

      <Stack gap={2} flex={1} style={{ minWidth: 0 }}>
        <Text size={1} weight="medium" textOverflow="ellipsis">
          {fileName}
        </Text>
      </Stack>

      <Box style={{ flex: "none" }}>
        <Badge tone="primary" fontSize={0}>
          Aprimo
        </Badge>
      </Box>

      <Box style={{ flex: "none" }}>
        <Button
          mode="bleed"
          icon={LaunchIcon}
          aria-label="Open public link"
          // The public link is what a front end will fetch, so being able to
          // check it is the point -- and the only thing lost by hiding the URL.
          onClick={() => window.open(value, "_blank", "noopener,noreferrer")}
        />
      </Box>
    </Flex>
  );
}
