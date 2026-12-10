// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toChecklistItemText } from "./to-checklist-item-text.js";

describe("toChecklistItemText", () => {
  it("removes the marker and keeps the markdown text as written", () => {
    expect(toChecklistItemText("  * [ ] **Pack** the bag")).toBe("**Pack** the bag");
  });
});
