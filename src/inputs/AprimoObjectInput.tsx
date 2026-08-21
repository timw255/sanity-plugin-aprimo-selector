import { useCallback, useMemo } from "react";
import { set, setIfMissing, unset, type ObjectInputProps } from "sanity";
import { Button, Stack } from "@sanity/ui";
import { SyncIcon } from "@sanity/icons";
import type { AprimoPluginConfig } from "../config";
import { AprimoAssetCard } from "../components/AprimoAssetCard";
import { ProblemNote } from "../components/ProblemNote";
import { SelectFromAprimoButton } from "../components/SelectFromAprimoButton";
import { useAprimoSelect } from "../hooks/useAprimoSelect";
import { readFieldOptions } from "../lib/fieldOptions";
import { isAprimoAssetValue } from "../lib/reference";
import { useInheritedScope } from "./context";

export interface AprimoObjectInputProps extends ObjectInputProps {
  config: AprimoPluginConfig;
}

/**
 * A single Aprimo reference, stored as an object.
 *
 * The object's fields are patched individually rather than replaced wholesale,
 * so `_key` and `_type` survive when this input is rendering an array member.
 */
export function AprimoObjectInput(props: AprimoObjectInputProps) {
  const { config, value, onChange, readOnly, schemaType } = props;

  // Memoised because it feeds the scope calculation: a fresh object every
  // render would rebuild the selector's search expression on every keystroke
  // elsewhere in the document.
  const inherited = useInheritedScope();
  const fieldScope = useMemo(
    () => inherited ?? readFieldOptions(schemaType.options).source,
    [inherited, schemaType.options],
  );
  const { isBusy, configProblem, rejectedExpressions, select } =
    useAprimoSelect(config, fieldScope);

  const handleSelect = useCallback(async () => {
    const reference = await select();
    if (!reference) return;

    onChange([
      setIfMissing({}),
      set(reference.aprimoId, ["aprimoId"]),
      set(reference.title, ["title"]),
      set(reference.publicUri, ["publicUri"]),
      set(reference.selectedAt, ["selectedAt"]),
      // Cleared rather than left behind: a replacement whose rendition Aprimo
      // did not name would otherwise keep the previous pick's rendition ID.
      reference.renditionId
        ? set(reference.renditionId, ["renditionId"])
        : unset(["renditionId"]),
    ]);
  }, [onChange, select]);

  const handleRemove = useCallback(() => onChange(unset()), [onChange]);

  const readable = isAprimoAssetValue(value);
  const hasValue = value !== undefined && value !== null;

  return (
    <Stack gap={3}>
      {configProblem && (
        <ProblemNote title="Aprimo is not configured">
          {configProblem}
        </ProblemNote>
      )}

      {rejectedExpressions.length > 0 && (
        <ProblemNote title="A limiting search expression was ignored">
          {rejectedExpressions.join("; ")} — parentheses are unbalanced, so it
          was dropped rather than combined into something else.
        </ProblemNote>
      )}

      {/* Tolerated on read, never discarded on write: content this plugin did
          not author stays exactly where it is until someone removes it. */}
      {hasValue && !readable && (
        <ProblemNote
          title="This value was not written by the Aprimo plugin"
          tone="critical"
        >
          It is missing the fields this input needs, so it cannot be shown as a
          card. Remove it to select from Aprimo, or edit it in the document’s
          raw JSON.
        </ProblemNote>
      )}

      {readable && (
        <AprimoAssetCard
          title={value.title}
          publicUri={value.publicUri}
          disabled={readOnly === true}
          onRemove={readOnly === true ? undefined : handleRemove}
        >
          {!readOnly && (
            <Button
              mode="ghost"
              icon={SyncIcon}
              text="Replace"
              onClick={handleSelect}
              disabled={isBusy || Boolean(configProblem)}
              loading={isBusy}
              style={{ flex: "none" }}
            />
          )}
        </AprimoAssetCard>
      )}

      {hasValue && !readable && !readOnly && (
        <Button
          mode="ghost"
          tone="critical"
          text="Remove unreadable value"
          onClick={handleRemove}
        />
      )}

      {!hasValue && !readOnly && (
        <SelectFromAprimoButton
          onClick={handleSelect}
          isBusy={isBusy}
          disabled={Boolean(configProblem)}
          isEmpty
        />
      )}
    </Stack>
  );
}
