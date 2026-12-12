import { describe, expect, it } from "vitest";
import { productPageMetadata } from "@/_components/product/lib/productPageMetadata";

describe("productPageMetadata", () => {
  it("points the canonical link at the sub-page itself", async () => {
    const generate = productPageMetadata("Manual", "/manual", { description: "d" });
    expect(await generate({ params: Promise.resolve({ productId: "3" }) })).toEqual({
      description: "d",
      title: "Manual",
      alternates: { canonical: "/produtos/3/manual" },
    });
  });

  it("escapes the product id", async () => {
    const meta = await productPageMetadata("Montagem", "/montagem")({ params: Promise.resolve({ productId: "a b/c" }) });
    expect(meta.alternates?.canonical).toBe("/produtos/a%20b%2Fc/montagem");
  });
});
