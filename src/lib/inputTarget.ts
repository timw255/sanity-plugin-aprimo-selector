import { readFieldOptions } from "./fieldOptions";
import { APRIMO_ASSET_TYPE } from "./reference";
import { extendsType, type NamedType } from "./schemaTypes";

/** Which of the plugin's inputs, if any, a field should be rendered with. */
export type AprimoInputTarget =
  "object" | "objectArray" | "string" | "stringArray" | null;

/** The parts of a schema type this decision reads. */
export interface TargetSchemaType extends NamedType {
  options?: unknown;
  of?: NamedType[];
}

/**
 * Decides whether a field belongs to this plugin.
 *
 * Two ways in, deliberately. The object type identifies itself by name, so a
 * field declared as `{type: 'aprimoAsset'}` needs no options at all. A plain
 * string or string array cannot be recognised that way -- it looks like every
 * other string in the Studio -- so it opts in with `options: {aprimo: true}`.
 *
 * Framework-free on purpose: this runs against every input the Studio renders,
 * and it is the one piece of the plugin worth being certain about.
 */
export function resolveInputTarget(
  schemaType: TargetSchemaType,
): AprimoInputTarget {
  const { enabled } = readFieldOptions(schemaType.options);

  if (schemaType.jsonType === "object") {
    return extendsType(schemaType, APRIMO_ASSET_TYPE) ? "object" : null;
  }

  if (schemaType.jsonType === "array") {
    const members = schemaType.of ?? [];
    if (members.some((member) => extendsType(member, APRIMO_ASSET_TYPE))) {
      return "objectArray";
    }
    // Every member has to be a string: in a mixed array the selector's URL
    // would be stored as whichever member type happened to come first.
    if (
      enabled &&
      members.length > 0 &&
      members.every((member) => member.jsonType === "string")
    ) {
      return "stringArray";
    }
    return null;
  }

  if (schemaType.jsonType === "string" && enabled) return "string";

  return null;
}
