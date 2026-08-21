import { describe, expect, it } from "vitest";
import { resolveInputTarget } from "./inputTarget";
import { APRIMO_ASSET_TYPE } from "./reference";

const aprimoType = { name: APRIMO_ASSET_TYPE, jsonType: "object" };

describe("which input a field gets", () => {
  it("claims the Aprimo object type by name", () => {
    expect(resolveInputTarget(aprimoType)).toBe("object");
  });

  it("claims a field declared as that type", () => {
    // A field is named after itself, with the type one link up the chain, so
    // comparing name alone would miss every real usage.
    expect(
      resolveInputTarget({
        name: "hero",
        jsonType: "object",
        type: aprimoType,
      }),
    ).toBe("object");
  });

  it("claims an array that accepts it", () => {
    expect(
      resolveInputTarget({
        name: "gallery",
        jsonType: "array",
        of: [aprimoType],
      }),
    ).toBe("objectArray");
  });

  it("leaves other objects and arrays alone", () => {
    // The resolver sees every input in the Studio; anything it does not
    // recognise has to fall through untouched.
    expect(resolveInputTarget({ name: "seo", jsonType: "object" })).toBe(null);
    expect(
      resolveInputTarget({
        name: "tags",
        jsonType: "array",
        of: [{ name: "string", jsonType: "string" }],
      }),
    ).toBe(null);
    expect(resolveInputTarget({ name: "title", jsonType: "string" })).toBe(
      null,
    );
  });

  it("takes a string or string array only when it opts in", () => {
    expect(
      resolveInputTarget({
        name: "heroUrl",
        jsonType: "string",
        options: { aprimo: true },
      }),
    ).toBe("string");
    expect(
      resolveInputTarget({
        name: "urls",
        jsonType: "array",
        options: { aprimo: true },
        of: [{ name: "string", jsonType: "string" }],
      }),
    ).toBe("stringArray");
  });

  it("refuses a mixed array even when it opts in", () => {
    // The selector returns a URL; in a mixed array it would be stored as
    // whichever member type happened to come first.
    expect(
      resolveInputTarget({
        name: "mixed",
        jsonType: "array",
        options: { aprimo: true },
        of: [
          { name: "string", jsonType: "string" },
          { name: "seo", jsonType: "object" },
        ],
      }),
    ).toBe(null);
  });

  it("prefers the Aprimo type over the opt-in when both are present", () => {
    expect(
      resolveInputTarget({
        name: "gallery",
        jsonType: "array",
        options: { aprimo: true },
        of: [aprimoType],
      }),
    ).toBe("objectArray");
  });
});
