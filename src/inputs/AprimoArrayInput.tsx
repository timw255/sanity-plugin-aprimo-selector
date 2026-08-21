import { useCallback, useMemo } from "react";
import type { ArrayOfObjectsInputProps, ObjectSchemaType } from "sanity";
import { Stack } from "@sanity/ui";
import type { AprimoPluginConfig } from "../config";
import { ProblemNote } from "../components/ProblemNote";
import { useAprimoSelect } from "../hooks/useAprimoSelect";
import { readFieldOptions } from "../lib/fieldOptions";
import { APRIMO_ASSET_TYPE, randomKey } from "../lib/reference";
import { extendsType } from "../lib/schemaTypes";
import { AprimoArrayFunctions } from "./AprimoArrayFunctions";
import { ArrayActionsProvider, InheritedScopeProvider } from "./context";

export interface AprimoArrayInputProps extends ArrayOfObjectsInputProps {
  config: AprimoPluginConfig;
}

/**
 * A list of Aprimo references.
 *
 * Sanity's own array input does the rendering: previews, drag-to-reorder,
 * remove, validation markers, and the unknown-member warnings that keep
 * foreign content visible instead of silently dropped. Only the add control is
 * replaced -- see `AprimoArrayFunctions`.
 */
export function AprimoArrayInput(props: AprimoArrayInputProps) {
  const { config, schemaType, value, readOnly, onInsert, renderDefault } =
    props;

  const fieldScope = useMemo(
    () => readFieldOptions(schemaType.options).source,
    [schemaType.options],
  );
  const { isBusy, configProblem, rejectedExpressions, select } =
    useAprimoSelect(config, fieldScope);

  /**
   * The `_type` a new member should carry.
   *
   * An array declares which types it accepts, and a member has to name one of
   * them. The Aprimo type is preferred; when a field aliases it under another
   * name, the first accepted object type is the only sensible fallback.
   */
  const memberTypeName = useMemo(() => {
    const members = schemaType.of as ObjectSchemaType[] | undefined;
    const aprimo = members?.find((member) =>
      extendsType(member, APRIMO_ASSET_TYPE),
    );
    return (aprimo ?? members?.[0])?.name ?? APRIMO_ASSET_TYPE;
  }, [schemaType.of]);

  const handleSelect = useCallback(async () => {
    const reference = await select();
    if (!reference) return;

    onInsert({
      // `onInsert` is typed only for the `_key` every member must carry;
      // an object member also has to name its own `_type`.
      items: [
        { ...reference, _type: memberTypeName, _key: randomKey() } as {
          _key: string;
        },
      ],
      position: "after",
      referenceItem: -1,
      // The item arrives complete, so opening its dialog would only put an
      // empty form in the editor's way.
      open: false,
    });
  }, [memberTypeName, onInsert, select]);

  const actions = useMemo(
    () => ({
      onSelect: handleSelect,
      isBusy,
      disabled: readOnly === true,
      isEmpty: !value?.length,
      configProblem,
      rejectedExpressions,
    }),
    [configProblem, handleSelect, isBusy, readOnly, rejectedExpressions, value],
  );

  return (
    <Stack gap={3}>
      {rejectedExpressions.length > 0 && (
        <ProblemNote title="A limiting search expression was ignored">
          {rejectedExpressions.join("; ")} — parentheses are unbalanced, so it
          was dropped rather than combined into something else.
        </ProblemNote>
      )}
      <InheritedScopeProvider scope={fieldScope}>
        <ArrayActionsProvider actions={actions}>
          {renderDefault({ ...props, arrayFunctions: AprimoArrayFunctions })}
        </ArrayActionsProvider>
      </InheritedScopeProvider>
    </Stack>
  );
}
