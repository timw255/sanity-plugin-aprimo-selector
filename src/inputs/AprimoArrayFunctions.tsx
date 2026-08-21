import { Stack } from "@sanity/ui";
import { ProblemNote } from "../components/ProblemNote";
import { SelectFromAprimoButton } from "../components/SelectFromAprimoButton";
import { useArrayActions } from "./context";

/**
 * Replaces the "Add item" control Sanity puts below an array.
 *
 * The default control creates an empty item and opens it for editing, which
 * for an Aprimo reference means a form with nothing an editor can usefully
 * fill in -- every field comes from the DAM. This opens the selector instead
 * and appends the finished item.
 *
 * Everything above the control -- the rows, their previews, drag-to-reorder,
 * remove -- is still Sanity's own array input, so it behaves exactly like
 * every other list in the Studio.
 */
export function AprimoArrayFunctions() {
  const actions = useArrayActions();

  // Rendered by Sanity's array input, which our own input always wraps in a
  // provider. A null context means something else mounted it.
  if (!actions) return null;

  const { onSelect, isBusy, disabled, isEmpty, configProblem } = actions;

  return (
    <Stack gap={3}>
      {configProblem && (
        <ProblemNote title="Aprimo is not configured">
          {configProblem}
        </ProblemNote>
      )}
      <SelectFromAprimoButton
        onClick={onSelect}
        isBusy={isBusy}
        disabled={disabled || Boolean(configProblem)}
        isEmpty={isEmpty}
      />
    </Stack>
  );
}
