import { Box, Button, Card, Flex } from "@sanity/ui";
import { AddIcon } from "@sanity/icons";

export interface SelectFromAprimoButtonProps {
  onClick: () => void;
  /** True while a selector window is open or a write is in flight. */
  isBusy: boolean;
  disabled?: boolean;
  /** Renders the empty-field drop zone rather than a bare button. */
  isEmpty?: boolean;
  text?: string;
}

/**
 * Where content gets added.
 *
 * A plain button rather than a menu: there is one action, and Sanity has no
 * native control for an external asset URL to model it on.
 */
export function SelectFromAprimoButton({
  onClick,
  isBusy,
  disabled,
  isEmpty,
  text = "Select from Aprimo",
}: SelectFromAprimoButtonProps) {
  const action = (
    // Disabled while a selector is open or a write is in flight: one runs at a
    // time, and without this the guard would swallow clicks silently.
    <Button
      mode="ghost"
      icon={AddIcon}
      text={text}
      onClick={onClick}
      disabled={disabled || isBusy}
      loading={isBusy}
    />
  );

  if (!isEmpty) return action;

  return (
    <Card
      padding={4}
      radius={2}
      tone="transparent"
      style={{ borderStyle: "dashed", borderWidth: 1 }}
      border
    >
      <Flex align="center" justify="center">
        <Box>{action}</Box>
      </Flex>
    </Card>
  );
}
