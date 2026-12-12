import { describe, expect, it } from "vitest";
import { isShowcaseSubcategory, parseProductSearch, productSearchHref } from "@/_data/showcase";

describe("product search URL", () => {
  it("reads pt-BR params", () => {
    expect(parseProductSearch({ busca: " furadeira ", categoria: "ferramentas", tipo: "furadeiras" })).toEqual({
      query: "furadeira",
      category: "tools",
      subcategory: "drill",
    });
  });

  it("still accepts the old English links", () => {
    expect(parseProductSearch({ q: "tv", category: "electronics", sub: "tv" })).toEqual({
      query: "tv",
      category: "electronics",
      subcategory: "tv",
    });
  });

  it("drops unknown categories and subcategories of another category", () => {
    expect(parseProductSearch({ categoria: "carros" }).category).toBeNull();
    expect(parseProductSearch({ categoria: "moveis", tipo: "furadeiras" }).subcategory).toBeNull();
    expect(isShowcaseSubcategory("furniture", "drill")).toBe(false);
  });

  it("uses the first value of repeated params", () => {
    expect(parseProductSearch({ busca: ["a", "b"] }).query).toBe("a");
  });

  it("builds links that parse back to the same filters", () => {
    const filters = { query: "lixadeira", category: "tools", subcategory: "sander" } as const;
    const href = productSearchHref(filters);
    expect(href).toBe("/produtos?busca=lixadeira&categoria=ferramentas&tipo=lixadeiras");
    expect(parseProductSearch(Object.fromEntries(new URL(href, "http://x").searchParams))).toEqual(filters);
  });

  it("leaves empty filters out", () => {
    expect(productSearchHref({ query: "  " })).toBe("/produtos");
    expect(productSearchHref({ subcategory: "drill" })).toBe("/produtos");
  });
});
