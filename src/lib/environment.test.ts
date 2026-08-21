import { describe, expect, it } from "vitest";
import { isValidEnvironment, normalizeEnvironment } from "./environment";

describe("aprimo environment", () => {
  it("accepts a bare subdomain", () => {
    expect(isValidEnvironment("contoso")).toBe(true);
    expect(isValidEnvironment("contoso-uat2")).toBe(true);
  });

  it("rejects anything that could retarget the pop-up", () => {
    // Each of these builds a URL pointing somewhere other than the tenant.
    for (const value of [
      "contoso.dam.aprimo.com",
      "https://contoso.dam.aprimo.com",
      "contoso/../evil",
      "contoso evil",
      "evil.com#",
      "",
      "-contoso",
      "contoso-",
    ]) {
      expect(isValidEnvironment(value), value).toBe(false);
    }
  });

  it("rejects upper case rather than failing silently", () => {
    // A browser lowercases the host when serialising an origin, so an
    // uppercase subdomain builds a URL that no reply can match.
    expect(isValidEnvironment("Contoso")).toBe(false);
    expect(normalizeEnvironment("  Contoso  ")).toBe("contoso");
  });
});
