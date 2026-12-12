import { describe, expect, it } from "vitest";
import { opensAppMenu } from "./menu-gesture.ts";

describe("context menu gesture", () => {
  it("opens on a right-click and a two-finger click", () => {
    expect(opensAppMenu({ button: 2, ctrlKey: false })).toBe(true);
    expect(opensAppMenu({ button: 2, ctrlKey: true })).toBe(true);
  });

  it("stays closed for a Ctrl-click, which adds to the selection", () => {
    expect(opensAppMenu({ button: 0, ctrlKey: true })).toBe(false);
  });
});
