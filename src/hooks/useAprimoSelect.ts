import { useCallback, useMemo, useRef, useState } from "react";
// Toasts moved to their own entry point in @sanity/ui v4.
import { useToast } from "@sanity/ui/toast";
import {
  DEFAULT_SELECTOR_ACCEPT,
  DEFAULT_SELECTOR_TITLE,
  type AprimoPluginConfig,
} from "../config";
import { openContentSelector } from "../aprimo/selector";
import { isValidEnvironment, normalizeEnvironment } from "../lib/environment";
import type { AprimoAssetValue } from "../lib/reference";
import { resolveSelectorScope, type ScopeSource } from "../lib/selectorScope";
import { isStorableUrl } from "../lib/storableUrl";

export interface AprimoSelectState {
  /** True while a selector window is open or a write is in flight. */
  isBusy: boolean;
  /**
   * Set when the selector cannot be opened at all, so the input can say so
   * instead of offering a button that will only ever fail.
   */
  configProblem: string | null;
  /** Configured expressions dropped for unbalanced parentheses. */
  rejectedExpressions: string[];
  /**
   * Opens the selector and returns what the editor picked, or null when they
   * cancelled or something went wrong -- failures are reported by toast, so a
   * caller only has to handle the value.
   *
   * Must be called straight from a click handler; see `openContentSelector`.
   */
  select: () => Promise<AprimoAssetValue | null>;
}

/**
 * The whole selection flow, shared by every field shape.
 *
 * Owning the busy flag here is what keeps one selector open at a time. The
 * guard is a ref rather than state because it is read and set synchronously
 * inside a click handler, before React re-renders; `isBusy` mirrors it for the
 * UI, because without that the guard would swallow clicks with no feedback.
 */
export function useAprimoSelect(
  config: AprimoPluginConfig,
  fieldScope: ScopeSource,
): AprimoSelectState {
  const toast = useToast();
  const [isBusy, setIsBusy] = useState(false);
  const inFlight = useRef(false);

  const environment = normalizeEnvironment(config.environment ?? "");

  const configProblem = useMemo(() => {
    if (!environment) {
      return (
        "No Aprimo environment is configured. Pass one to aprimoPlugin() in " +
        "sanity.config.ts."
      );
    }
    if (!isValidEnvironment(environment)) {
      return (
        `"${config.environment}" is not an Aprimo tenant subdomain. Use the ` +
        `subdomain on its own, in lower case -- "contoso" for ` +
        `contoso.dam.aprimo.com.`
      );
    }
    return null;
  }, [config.environment, environment]);

  const { scope, rejected } = useMemo(
    () => resolveSelectorScope(config, fieldScope),
    [config, fieldScope],
  );

  const select = useCallback(async (): Promise<AprimoAssetValue | null> => {
    if (inFlight.current || configProblem) return null;
    inFlight.current = true;
    setIsBusy(true);

    try {
      // Called before any await, so the browser still sees the click that
      // authorised the pop-up.
      const outcome = await openContentSelector({
        environment,
        limitingSearchExpression: scope.limitingSearchExpression,
        facets: scope.facets,
        title: config.selectorTitle ?? DEFAULT_SELECTOR_TITLE,
        accept: config.selectorAcceptLabel ?? DEFAULT_SELECTOR_ACCEPT,
      });

      if (outcome.status === "blocked") {
        throw new Error(
          "The Aprimo window was blocked. Allow pop-ups for this site, then try again.",
        );
      }
      if (outcome.status === "cancelled") return null;

      const { selection } = outcome;
      const publicUri = selection.rendition?.publicuri;
      if (!publicUri) {
        // The selector lists only records with an active public link, so this
        // means the link changed between listing and selection.
        throw new Error(
          `No public link came back for "${selection.title}". Confirm its ` +
            `public link is still active in Aprimo.`,
        );
      }
      if (!isStorableUrl(publicUri)) {
        // Whatever lands here becomes document content that front ends will
        // render, so only ordinary web URLs are written.
        throw new Error(
          `Aprimo returned a link for "${selection.title}" that is not an ` +
            `http or https URL, so it was not stored.`,
        );
      }

      return {
        aprimoId: selection.id,
        title: selection.title,
        renditionId: selection.rendition?.id,
        publicUri,
        selectedAt: new Date().toISOString(),
      };
    } catch (caught) {
      toast.push({
        status: "error",
        title: "Could not add Aprimo content",
        description: caught instanceof Error ? caught.message : String(caught),
      });
      return null;
    } finally {
      inFlight.current = false;
      setIsBusy(false);
    }
  }, [
    config.selectorAcceptLabel,
    config.selectorTitle,
    configProblem,
    environment,
    scope,
    toast,
  ]);

  return { isBusy, configProblem, rejectedExpressions: rejected, select };
}
