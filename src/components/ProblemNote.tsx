import { Card, Flex, Stack, Text } from "@sanity/ui";
import { WarningOutlineIcon } from "@sanity/icons";
import type { ReactNode } from "react";

export interface ProblemNoteProps {
  title: string;
  children: ReactNode;
  tone?: "caution" | "critical";
}

/**
 * A configuration or data problem, stated in the field rather than the
 * console.
 *
 * The people who hit these are editors, who cannot fix `sanity.config.ts` --
 * so each message has to say enough for them to hand it to whoever can.
 */
export function ProblemNote({
  title,
  children,
  tone = "caution",
}: ProblemNoteProps) {
  return (
    <Card padding={3} radius={2} tone={tone} border>
      <Flex gap={3}>
        <Text size={1}>
          <WarningOutlineIcon />
        </Text>
        <Stack gap={3} flex={1}>
          <Text size={1} weight="medium">
            {title}
          </Text>
          <Text size={1} muted>
            {children}
          </Text>
        </Stack>
      </Flex>
    </Card>
  );
}
