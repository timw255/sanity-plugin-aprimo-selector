import type {
  ArrayOfObjectsInputProps,
  ArrayOfPrimitivesInputProps,
  InputProps,
  ObjectInputProps,
  StringInputProps,
} from "sanity";
import type { AprimoPluginConfig } from "../config";
import { resolveInputTarget } from "../lib/inputTarget";
import { AprimoArrayInput } from "./AprimoArrayInput";
import { AprimoObjectInput } from "./AprimoObjectInput";
import { AprimoStringArrayInput } from "./AprimoStringArrayInput";
import { AprimoStringInput } from "./AprimoStringInput";
import { AprimoStringItem } from "./AprimoStringItem";
import { useIsInAprimoStringArray } from "./context";

/**
 * The Studio-wide input resolver.
 *
 * Sanity hands a plugin's `form.components.input` *every* input in the Studio,
 * so anything not ours is passed straight back to `renderDefault` -- and the
 * decision is a cheap synchronous look at the schema type.
 */
export function createAprimoInputResolver(config: AprimoPluginConfig) {
  return function AprimoInputResolver(props: InputProps) {
    // Unconditional, as a hook must be. It is false for every input in the
    // Studio except the members of an Aprimo string array.
    const isLinkMember = useIsInAprimoStringArray();

    const target = resolveInputTarget(props.schemaType);

    // A member of a list of links: nothing in its own schema type marks it,
    // only its position in the tree.
    if (!target && isLinkMember && props.schemaType.jsonType === "string") {
      const value = props.value;
      return (
        <AprimoStringItem value={typeof value === "string" ? value : ""} />
      );
    }

    switch (target) {
      case "object":
        return (
          <AprimoObjectInput {...(props as ObjectInputProps)} config={config} />
        );
      case "objectArray":
        return (
          <AprimoArrayInput
            {...(props as ArrayOfObjectsInputProps)}
            config={config}
          />
        );
      case "string":
        return (
          <AprimoStringInput {...(props as StringInputProps)} config={config} />
        );
      case "stringArray":
        return (
          <AprimoStringArrayInput
            {...(props as ArrayOfPrimitivesInputProps)}
            config={config}
          />
        );
      default:
        return props.renderDefault(props);
    }
  };
}
