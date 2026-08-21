import { describe, expect, it } from "vitest";
import { readFieldOptions } from "./fieldOptions";

describe("field options", () => {
  it("treats a bare true as opting in with no narrowing", () => {
    expect(readFieldOptions({ aprimo: true })).toEqual({
      enabled: true,
      source: {},
    });
  });

  it("reads a field's own scope", () => {
    expect(
      readFieldOptions({
        aprimo: { limitingSearchExpression: "A", facets: ["Brand"] },
      }),
    ).toEqual({
      enabled: true,
      source: { limitingSearchExpression: "A", facets: ["Brand"] },
    });
  });

  it("tolerates any shape, because it sees every field in the Studio", () => {
    // The resolver runs against schema types the plugin knows nothing about,
    // so anything that threw here would take down an unrelated input.
    const shapes: unknown[] = [
      undefined,
      null,
      "string",
      7,
      {},
      { aprimo: false },
      { aprimo: "yes" },
    ];
    for (const options of shapes) {
      expect(readFieldOptions(options).enabled, JSON.stringify(options)).toBe(
        false,
      );
    }
  });

  it("ignores members of the wrong type rather than passing them on", () => {
    const { enabled, source } = readFieldOptions({
      aprimo: { limitingSearchExpression: 7, facets: { a: 1 } },
    });
    expect(enabled).toBe(true);
    expect(source).toEqual({
      limitingSearchExpression: undefined,
      facets: undefined,
    });
  });
});
