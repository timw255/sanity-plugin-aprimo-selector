import { createContext, useContext, type ReactNode } from "react";
import type { ScopeSource } from "../lib/selectorScope";

/**
 * The Aprimo settings of the field an item belongs to.
 *
 * An array's `options.aprimo` sits on the array field, but the input that
 * renders an individual member is bound to the member's own type and never
 * sees them. Without this an item opened from the list would browse the whole
 * DAM while the list's own button browsed a narrowed slice.
 */
const InheritedScope = createContext<ScopeSource | null>(null);

export function InheritedScopeProvider({
  scope,
  children,
}: {
  scope: ScopeSource;
  children: ReactNode;
}) {
  return (
    <InheritedScope.Provider value={scope}>{children}</InheritedScope.Provider>
  );
}

export function useInheritedScope(): ScopeSource | null {
  return useContext(InheritedScope);
}

export interface ArrayActions {
  onSelect: () => void;
  isBusy: boolean;
  disabled: boolean;
  isEmpty: boolean;
  configProblem: string | null;
  rejectedExpressions: string[];
}

/**
 * What the replacement "add" control needs.
 *
 * Sanity renders `arrayFunctions` from inside its own array input, so the only
 * way to reach it is through the tree -- the component itself is a plain
 * module-level one, which keeps it from remounting on every keystroke.
 */
const ArrayActionsContext = createContext<ArrayActions | null>(null);

export function ArrayActionsProvider({
  actions,
  children,
}: {
  actions: ArrayActions;
  children: ReactNode;
}) {
  return (
    <ArrayActionsContext.Provider value={actions}>
      {children}
    </ArrayActionsContext.Provider>
  );
}

export function useArrayActions(): ArrayActions | null {
  return useContext(ArrayActionsContext);
}

/**
 * Marks the subtree of a string array that stores Aprimo links.
 *
 * The members of such an array are ordinary `string` schema types -- the
 * `options.aprimo` that opted the field in sits on the array, and a member has
 * no way to see its parent. Without this marker the resolver cannot tell a
 * stored CDN link from any other string in the Studio, and Sanity draws a text
 * box showing the raw URL.
 */
const StringArrayContext = createContext(false);

export function StringArrayProvider({ children }: { children: ReactNode }) {
  return (
    <StringArrayContext.Provider value={true}>
      {children}
    </StringArrayContext.Provider>
  );
}

export function useIsInAprimoStringArray(): boolean {
  return useContext(StringArrayContext);
}
