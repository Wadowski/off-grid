// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { notifyListsChanged } from "./notify-lists-changed.js";
import { useListsChanged } from "./use-lists-changed.js";

describe("useListsChanged", () => {
  it("calls the latest handler when lists change and stops after unmount", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender, unmount } = renderHook((handler: () => void) => useListsChanged(handler), {
      initialProps: first,
    });
    rerender(second);

    notifyListsChanged();
    unmount();
    notifyListsChanged();

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});
