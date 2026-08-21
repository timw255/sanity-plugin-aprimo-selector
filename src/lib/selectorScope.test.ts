import { describe, expect, it } from "vitest";
import {
  HAS_PUBLIC_URI,
  isBalanced,
  parseFacets,
  resolveSelectorScope,
  withPublicLinkFilter,
} from "./selectorScope";

const expressionOf = (studio: object, field: object) =>
  resolveSelectorScope(studio, field).scope.limitingSearchExpression;

describe("selector scope", () => {
  it("always applies the public-link requirement", () => {
    // Without it the selector lists records with no URL to store, and every
    // pick fails after the editor has already chosen.
    expect(withPublicLinkFilter("")).toBe(HAS_PUBLIC_URI);
    expect(withPublicLinkFilter("(A)")).toBe(`${HAS_PUBLIC_URI} AND ((A))`);
  });

  it("combines both levels, parenthesised", () => {
    // Unparenthesised, "A OR B" AND "C" composes as "A OR (B AND C)" and the
    // field-level restriction quietly stops applying to the "A" case.
    expect(
      expressionOf(
        { limitingSearchExpression: "A OR B" },
        { limitingSearchExpression: "C" },
      ),
    ).toBe("(A OR B) AND (C)");
  });

  it("uses whichever level is set on its own", () => {
    expect(expressionOf({ limitingSearchExpression: "A" }, {})).toBe("(A)");
    expect(expressionOf({}, { limitingSearchExpression: "B" })).toBe("(B)");
    expect(expressionOf({}, {})).toBe("");
    // Whitespace is not an expression.
    expect(expressionOf({ limitingSearchExpression: "   " }, {})).toBe("");
  });

  it("drops an unbalanced expression and reports it", () => {
    // A stray ")" would close the wrapper early, leaving the other level's
    // restriction outside it -- which on the wrong side of an OR widens
    // rather than narrows.
    const resolved = resolveSelectorScope(
      { limitingSearchExpression: "A)" },
      { limitingSearchExpression: "B" },
    );
    expect(resolved.scope.limitingSearchExpression).toBe("(B)");
    expect(resolved.rejected).toEqual(["A)"]);
  });

  it("counts parentheses only outside string literals", () => {
    expect(isBalanced("Title = 'Q1 (draft)'")).toBe(true);
    expect(isBalanced("(Title = 'x')")).toBe(true);
    expect(isBalanced("(Title = 'x'")).toBe(false);
    expect(isBalanced(")(")).toBe(false);
    // Aprimo escapes a quote inside a literal by doubling it, which leaves
    // the scanner inside the literal exactly as it should.
    expect(isBalanced("Title = 'it''s (fine)'")).toBe(true);
    // An unterminated literal means the expression is malformed anyway.
    expect(isBalanced("Title = 'x")).toBe(false);
  });

  it("lets a field replace the studio's facets", () => {
    const withField = resolveSelectorScope({ facets: "A, B" }, { facets: "C" });
    expect(withField.scope.facets).toEqual(["C"]);

    const withoutField = resolveSelectorScope({ facets: "A, B" }, {});
    expect(withoutField.scope.facets).toEqual(["A", "B"]);
  });

  it("accepts facets as a list or as the comma-separated form", () => {
    expect(parseFacets("Brand, Channel")).toEqual(["Brand", "Channel"]);
    expect(parseFacets(["Brand", " Channel "])).toEqual(["Brand", "Channel"]);
    expect(parseFacets(" , ")).toEqual([]);
    expect(parseFacets(undefined)).toEqual([]);
  });
});
