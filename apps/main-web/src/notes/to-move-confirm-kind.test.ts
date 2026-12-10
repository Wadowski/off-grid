// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toMoveConfirmKind } from "./to-move-confirm-kind.js";

describe("toMoveConfirmKind", () => {
  it("is a same-owner move when the target owner is the note owner", () => {
    expect(toMoveConfirmKind("personal", "personal")).toBe("same-owner");
    expect(toMoveConfirmKind("family-1", "family-1")).toBe("same-owner");
  });

  it("is a cross-owner move when the target owner differs", () => {
    expect(toMoveConfirmKind("personal", "family-1")).toBe("cross-owner");
    expect(toMoveConfirmKind("family-1", "personal")).toBe("cross-owner");
  });
});
