import { describe, expect, it } from "vitest";
import { isStorableUrl } from "./storableUrl";

describe("storable url", () => {
  it("allows ordinary web URLs", () => {
    expect(isStorableUrl("https://cdn.test/a.jpg")).toBe(true);
    expect(isStorableUrl("http://cdn.test/a.jpg")).toBe(true);
  });

  it("refuses anything a consumer could execute", () => {
    // Inert in the Studio, dangerous in a front end that puts it in an href,
    // a CSS url(), or window.open.
    for (const value of [
      "javascript:alert(1)",
      "data:text/html;base64,PHNjcmlwdD4=",
      "file:///etc/passwd",
      "not a url",
      "",
    ]) {
      expect(isStorableUrl(value), value).toBe(false);
    }
  });
});
