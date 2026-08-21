import { useCallback, useMemo } from "react";
import type { ArrayOfPrimitivesInputProps } from "sanity";
import { Stack } from "@sanity/ui";
import type { AprimoPluginConfig } from "../config";
import { ProblemNote } from "../components/ProblemNote";
import { useAprimoSelect } from "../hooks/useAprimoSelect";
import { readFieldOptions } from "../lib/fieldOptions";
import { AprimoArrayFunctions } from "./AprimoArrayFunctions";
import { ArrayActionsProvider, StringArrayProvider } from "./context";

export interface AprimoStringArrayInputProps extends ArrayOfPrimitivesInputProps {
  config: AprimoPluginConfig;
}

/**
 * A list of public CDN links, stored as plain strings.
 *
 * Sanity's own array input renders the list, so drag-to-reorder and remove
 * behave as they do anywhere else. The add control is replaced, and so are the
 * row contents -- see `AprimoStringItem`.
 */
export function AprimoStringArrayInput(props: AprimoStringArrayInputProps) {
  const { config, schemaType, value, readOnly, onItemAppend, renderDefault } =
    props;

  const fieldScope = useMemo(
    () => readFieldOptions(schemaType.options).source,
    [schemaType.options],
  );
  const { isBusy, configProblem, rejectedExpressions, select } =
    useAprimoSelect(config, fieldScope);

  const handleSelect = useCallback(async () => {
    const reference = await select();
    if (reference) onItemAppend(reference.publicUri);
  }, [onItemAppend, select]);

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
      <ArrayActionsProvider actions={actions}>
        {/* Marks the members below as Aprimo links, so the resolver renders
            them as rows rather than as text boxes full of URL. */}
        <StringArrayProvider>
          {renderDefault({ ...props, arrayFunctions: AprimoArrayFunctions })}
        </StringArrayProvider>
      </ArrayActionsProvider>
    </Stack>
  );
}
