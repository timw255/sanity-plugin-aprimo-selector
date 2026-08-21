import { type ReactNode } from "react";
import { Badge, Box, Button, Card, Flex, Stack, Text } from "@sanity/ui";
// Menus live in their own entry point as of @sanity/ui v4; the root
// re-exports are typed `never` and fail to compile.
import { Menu, MenuButton, MenuItem } from "@sanity/ui/menu";
import { EllipsisVerticalIcon, LaunchIcon, TrashIcon } from "@sanity/icons";
import { fileNameFromUrl } from "../lib/mediaType";
import { AssetThumbnail } from "./AssetThumbnail";

export interface AprimoAssetCardProps {
  title: string;
  publicUri: string;
  /** Absent on a read-only field, where there is nothing to remove. */
  onRemove?: () => void;
  disabled?: boolean;
  /** Extra controls, e.g. a Replace button on a single-value field. */
  children?: ReactNode;
}

/**
 * One selected item.
 *
 * Every card carries an "Aprimo" badge. Because it otherwise looks native, an
 * editor would reasonably assume the file sits in their Sanity asset library --
 * when in fact nothing was copied and the DAM still owns it.
 */
export function AprimoAssetCard({
  title,
  publicUri,
  onRemove,
  disabled,
  children,
}: AprimoAssetCardProps) {
  const fileName = fileNameFromUrl(publicUri);

  return (
    <Card padding={2} radius={2} border>
      <Flex align="center" gap={3}>
        <AssetThumbnail publicUri={publicUri} />

        <Stack gap={2} flex={1} style={{ minWidth: 0 }}>
          <Text size={1} weight="medium" textOverflow="ellipsis">
            {title}
          </Text>
          <Text size={0} muted textOverflow="ellipsis">
            {fileName}
          </Text>
        </Stack>

        <Box style={{ flex: "none" }}>
          <Badge tone="primary" fontSize={0}>
            Aprimo
          </Badge>
        </Box>

        {children}

        <Box style={{ flex: "none" }}>
          <MenuButton
            id={`aprimo-actions-${publicUri}`}
            button={
              <Button
                mode="bleed"
                icon={EllipsisVerticalIcon}
                aria-label="Actions"
              />
            }
            menu={
              <Menu>
                <MenuItem
                  icon={LaunchIcon}
                  text="Open public link"
                  // The public link is what a front end will fetch, so being
                  // able to check it is the point.
                  onClick={() =>
                    window.open(publicUri, "_blank", "noopener,noreferrer")
                  }
                />
                <MenuItem
                  icon={TrashIcon}
                  text="Remove"
                  tone="critical"
                  disabled={disabled || !onRemove}
                  onClick={onRemove}
                />
              </Menu>
            }
            popover={{ portal: true, placement: "bottom-end" }}
          />
        </Box>
      </Flex>
    </Card>
  );
}
