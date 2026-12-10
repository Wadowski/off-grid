// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { applyPendingSelection } from "./apply-pending-selection.js";

describe("applyPendingSelection", () => {
  it("focuses the textarea, selects the pending range and clears it", () => {
    const element = {
      focus: vi.fn(),
      setSelectionRange: vi.fn(),
    } as unknown as HTMLTextAreaElement;
    const pending = { current: { start: 2, end: 8 } };
    applyPendingSelection(element, pending);
    expect(element.focus).toHaveBeenCalled();
    expect(element.setSelectionRange).toHaveBeenCalledWith(2, 8);
    expect(pending.current).toBeNull();
  });

  it("does nothing without a textarea or a pending selection", () => {
    const pending = { current: { start: 0, end: 0 } };
    applyPendingSelection(null, pending);
    expect(pending.current).toEqual({ start: 0, end: 0 });
  });
});
