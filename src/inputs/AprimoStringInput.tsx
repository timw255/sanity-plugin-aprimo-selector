import { useCallback, useMemo } from "react";
import { set, unset, type StringInputProps } from "sanity";
import { Button, Stack } from "@sanity/ui";
import { SyncIcon } from "@sanity/icons";
import type { AprimoPluginConfig } from "../config";
import { AprimoAssetCard } from "../components/AprimoAssetCard";
import { ProblemNote } from "../components/ProblemNote";
import { SelectFromAprimoButton } from "../components/SelectFromAprimoButton";
import { useAprimoSelect } from "../hooks/useAprimoSelect";
import { readFieldOptions } from "../lib/fieldOptions";
import { fileNameFromUrl } from "../lib/mediaType";
import { useInheritedScope } from "./context";

export interface AprimoStringInputProps extends StringInputProps {
  config: AprimoPluginConfig;
}

/**
 * A single public CDN link, stored as a plain string.
 *
 * The field holds a URL and nothing else, so the filename is the only label
 * available. The `aprimoAsset` object type keeps the record's own title.
 */
export function AprimoStringInput(props: AprimoStringInputProps) {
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
    if (reference) onChange(set(reference.publicUri));
  }, [onChange, select]);

  // Cleared rather than set to "", so validation sees the field as unset.
  const handleRemove = useCallback(() => onChange(unset()), [onChange]);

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

      {value ? (
        <AprimoAssetCard
          title={fileNameFromUrl(value)}
          publicUri={value}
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
      ) : (
        !readOnly && (
          <SelectFromAprimoButton
            onClick={handleSelect}
            isBusy={isBusy}
            disabled={Boolean(configProblem)}
            isEmpty
          />
        )
      )}
    </Stack>
  );
}
