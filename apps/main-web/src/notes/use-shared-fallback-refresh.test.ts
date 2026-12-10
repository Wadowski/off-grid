// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SHARED_REFRESH_INTERVAL_MS } from "./constants.js";
import { useSharedFallbackRefresh } from "./use-shared-fallback-refresh.js";

const setVisibility = (state: "visible" | "hidden") => {
  Object.defineProperty(document, "visibilityState", { configurable: true, value: state });
  document.dispatchEvent(new Event("visibilitychange"));
};

describe("useSharedFallbackRefresh", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setVisibility("visible");
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("refreshes when the window gets focus", () => {
    const refresh = vi.fn();
    renderHook(() => useSharedFallbackRefresh(refresh));
    window.dispatchEvent(new Event("focus"));
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("refreshes when the tab becomes visible again but not when it is hidden", () => {
    const refresh = vi.fn();
    renderHook(() => useSharedFallbackRefresh(refresh));
    setVisibility("hidden");
    expect(refresh).not.toHaveBeenCalled();
    setVisibility("visible");
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("refreshes every interval while the tab is visible and skips hidden intervals", () => {
    const refresh = vi.fn();
    renderHook(() => useSharedFallbackRefresh(refresh));
    vi.advanceTimersByTime(SHARED_REFRESH_INTERVAL_MS);
    expect(refresh).toHaveBeenCalledTimes(1);
    setVisibility("hidden");
    vi.advanceTimersByTime(SHARED_REFRESH_INTERVAL_MS);
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("removes its listeners and timer when unmounted", () => {
    const refresh = vi.fn();
    const { unmount } = renderHook(() => useSharedFallbackRefresh(refresh));
    unmount();
    window.dispatchEvent(new Event("focus"));
    vi.advanceTimersByTime(SHARED_REFRESH_INTERVAL_MS);
    expect(refresh).not.toHaveBeenCalled();
  });
});
