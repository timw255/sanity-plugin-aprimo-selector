import {
  contentSelector,
  type ContentSelectorOptions,
  type Selection,
} from "aprimo-js/content-selector";
import { isValidEnvironment } from "../lib/environment";
import { withPublicLinkFilter } from "../lib/selectorScope";

export interface OpenSelectorInput {
  environment: string;
  limitingSearchExpression?: string;
  facets?: string[];
  title: string;
  accept: string;
}

/** Distinguishes "no selection" outcomes so callers can message them. */
export type SelectorOutcome =
  | { status: "selected"; selection: Selection }
  | { status: "cancelled" }
  | { status: "blocked" };

/** Preferred pop-up size, shrunk to fit when the screen is smaller. */
const PREFERRED_WIDTH = 1200;
const PREFERRED_HEIGHT = 800;

/** Left around the pop-up when it has to shrink to fit. */
const SCREEN_MARGIN = 48;

/** How often to check whether the popup has been closed. */
const CLOSE_POLL_MS = 500;

/**
 * Centres the pop-up on the screen the browser is currently on.
 *
 * Without explicit coordinates a browser places a sized pop-up wherever it
 * likes -- usually the top-left of the primary monitor, which on a
 * multi-monitor setup can be a screen the editor is not even looking at.
 *
 * `screen.availLeft`/`availTop` are what make this monitor-aware: they are the
 * offset of the current screen within the whole desktop.
 */
function centredPopupFeatures(): string {
  const availWidth = window.screen.availWidth || PREFERRED_WIDTH;
  const availHeight = window.screen.availHeight || PREFERRED_HEIGHT;

  // Non-standard, but supported everywhere it matters and simply 0 on a
  // single-monitor setup.
  const offsetLeft = (window.screen as Screen & { availLeft?: number })
    .availLeft;
  const offsetTop = (window.screen as Screen & { availTop?: number }).availTop;

  const width = Math.min(PREFERRED_WIDTH, availWidth - SCREEN_MARGIN);
  const height = Math.min(PREFERRED_HEIGHT, availHeight - SCREEN_MARGIN);
  const left = Math.round((offsetLeft ?? 0) + (availWidth - width) / 2);
  const top = Math.round((offsetTop ?? 0) + (availHeight - height) / 2);

  return [
    `width=${width}`,
    `height=${height}`,
    `left=${left}`,
    `top=${top}`,
    "menubar=no",
    "toolbar=no",
    "resizable=yes",
  ].join(",");
}

/**
 * Where the selector should post its reply.
 *
 * The Studio normally has an ordinary origin, and naming it means Aprimo will
 * only ever deliver the selection to this exact site. A Studio embedded in a
 * sandboxed frame has an opaque origin, serialised as the string "null", which
 * cannot be used as a postMessage target -- there `"*"` is the only workable
 * value, and `aprimo-js` still drops any reply whose `event.origin` is not the
 * tenant's.
 */
function replyTarget(): string {
  const origin = window.location.origin;
  return origin && origin !== "null" ? origin : "*";
}

/**
 * Captures the window handle that `aprimo-js` opens.
 *
 * Without the `WindowProxy` there is no way to tell a blocked pop-up from one
 * the editor simply has not finished with -- both look like a promise that
 * never settles. `window.open` is swapped only for the duration of the
 * synchronous open call, so no other caller can observe it.
 */
function captureOpenedWindow(run: () => void): Window | null {
  const nativeOpen = window.open;
  let opened: Window | null = null;

  window.open = function trackingOpen(
    url?: string | URL,
    target?: string,
    features?: string,
  ): Window | null {
    opened = nativeOpen.call(window, url, target, features);
    return opened;
  };

  try {
    run();
  } finally {
    window.open = nativeOpen;
  }

  return opened;
}

/**
 * Opens the Aprimo Content Selector from the Studio.
 *
 * Always `singlerendition`: it is the mode that returns a public URI, which is
 * what this plugin stores. It also puts the choice of rendition in the
 * editor's hands, so they pick the exact crop or size that gets published.
 * Array fields accumulate one pick per click.
 *
 * It must be called straight from a click handler -- `window.open` survives a
 * browser's pop-up rules only while a user gesture is on the stack.
 *
 * The promise always settles. Cancel arrives as a message; closing the window
 * does not, so the closed state is polled, and a blocked pop-up is reported
 * rather than left hanging. It settles once, so a late message from an
 * abandoned selector cannot overwrite a newer result.
 */
export function openContentSelector(
  input: OpenSelectorInput,
): Promise<SelectorOutcome> {
  // Checked here rather than only where it is configured. The value is
  // interpolated into a URL and handed to `window.open`, so this is the point
  // that has to hold.
  if (!isValidEnvironment(input.environment)) {
    return Promise.reject(
      new Error(
        `"${input.environment}" is not a valid Aprimo environment. ` +
          `Set the tenant subdomain only, in lower case, where the plugin is ` +
          `registered in sanity.config.ts.`,
      ),
    );
  }

  const selector = contentSelector(input.environment);

  // Applied here, at the sink, so no caller can omit it.
  const limitingSearchExpression = withPublicLinkFilter(
    input.limitingSearchExpression?.trim() ?? "",
  );

  const options: ContentSelectorOptions = {
    title: input.title,
    accept: input.accept,
    select: "singlerendition",
    limitingSearchExpression,
    targetOrigin: replyTarget(),
    windowFeatures: centredPopupFeatures(),
  };
  if (input.facets?.length) {
    options.facets = input.facets;
  }

  return new Promise<SelectorOutcome>((resolve, reject) => {
    let settled = false;
    // Explicitly initialised: `settle` closes over it and can run before the
    // watcher is ever started, when the pop-up is blocked or Aprimo replies
    // immediately.
    let watcherId: ReturnType<typeof setInterval> | undefined = undefined;

    const settle = (outcome: SelectorOutcome) => {
      if (settled) return;
      settled = true;
      clearInterval(watcherId);
      resolve(outcome);
    };

    let popup: Window | null;
    try {
      popup = captureOpenedWindow(() =>
        selector.open(options, (result) => {
          if (result.result === "cancel") {
            settle({ status: "cancelled" });
            return;
          }
          // Shape-checked before use: the payload arrives by postMessage,
          // and a missing or non-array `selection` would otherwise throw
          // during the callback.
          const selection = Array.isArray(result.selection)
            ? result.selection[0]
            : undefined;
          settle(
            selection
              ? { status: "selected", selection }
              : { status: "cancelled" },
          );
        }),
      );
    } catch (caught) {
      // `open` builds its URL synchronously and throws on, for example, a
      // configured expression containing characters btoa cannot encode.
      settled = true;
      reject(caught instanceof Error ? caught : new Error(String(caught)));
      return;
    }

    if (!popup) {
      settle({ status: "blocked" });
      return;
    }

    // Closing the window posts nothing, so without this the promise would
    // wait forever on an editor who has already moved on.
    watcherId = setInterval(() => {
      if (popup.closed) settle({ status: "cancelled" });
    }, CLOSE_POLL_MS);
  });
}

export type { Selection };
