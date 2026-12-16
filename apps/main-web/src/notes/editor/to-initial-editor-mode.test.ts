// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toInitialEditorMode } from "./to-initial-editor-mode.js";

describe("toInitialEditorMode", () => {
  it("opens in Raw when the router state asks for edit mode", () => {
    expect(toInitialEditorMode({ openInEditMode: true })).toBe("raw");
  });

  it("opens in Preview when there is no router state", () => {
    expect(toInitialEditorMode(undefined)).toBe("preview");
    expect(toInitialEditorMode(null)).toBe("preview");
  });

  it("opens in Preview when the router state does not ask for edit mode", () => {
    expect(toInitialEditorMode({})).toBe("preview");
    expect(toInitialEditorMode({ openInEditMode: false })).toBe("preview");
  });

  it("opens in Preview when the router state has an unexpected shape", () => {
    expect(toInitialEditorMode({ openInEditMode: "yes" })).toBe("preview");
    expect(toInitialEditorMode("openInEditMode")).toBe("preview");
  });
});
