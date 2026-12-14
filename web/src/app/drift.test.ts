import { describe, expect, it } from "vitest";
import { driftWant } from "./drift.ts";

describe("first-run symbols", () => {
  it("puts more symbols on a larger board", () => {
    expect(driftWant(780, 560)).toBeLessThan(driftWant(1100, 560));
    expect(driftWant(1100, 560)).toBeLessThan(driftWant(1400, 820));
  });
});
