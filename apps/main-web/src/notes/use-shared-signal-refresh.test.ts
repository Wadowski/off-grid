// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useSharedSignalRefresh } from "./use-shared-signal-refresh.js";

describe("useSharedSignalRefresh", () => {
  it("does not refresh for the count it starts with", () => {
    const refresh = vi.fn();
    renderHook(() => useSharedSignalRefresh(0, refresh));
    expect(refresh).not.toHaveBeenCalled();
  });

  it("refreshes once each time the signal count goes up", () => {
    const refresh = vi.fn();
    const { rerender } = renderHook(({ count }) => useSharedSignalRefresh(count, refresh), {
      initialProps: { count: 0 },
    });
    rerender({ count: 1 });
    rerender({ count: 1 });
    rerender({ count: 2 });
    expect(refresh).toHaveBeenCalledTimes(2);
  });
});
