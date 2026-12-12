import { describe, expect, it } from "vitest";
import { toSpecs } from "@/lib/productSpecs";

describe("toSpecs", () => {
  it("joins value and unit and translates known names", () => {
    expect(toSpecs([{ name: "Voltage", unit: "V", value: "18" }])).toEqual([{ key: "Voltage-0", value: "18 V", label: "tensão" }]);
  });

  it("skips invalid entries and respects the limit", () => {
    const specs = [null, { name: "Color" }, { name: "Color", unit: null, value: "" }, { name: "Color", unit: null, value: "Azul" }, { name: "Weight", unit: "kg", value: "2" }];
    expect(toSpecs(specs, 1)).toEqual([{ key: "Color-0", value: "Azul", label: "color" }]);
  });

  it("returns an empty list for non-arrays", () => {
    expect(toSpecs({ name: "x" })).toEqual([]);
    expect(toSpecs(undefined)).toEqual([]);
  });
});
