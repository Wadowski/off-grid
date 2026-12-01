// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AsyncStatus } from "./types.js";
import { useMinimumSkeletonTime } from "./use-minimum-skeleton-time.js";

const MINIMUM_MS = 150;

const renderWithStatus = (initialStatus: AsyncStatus) =>
  renderHook(({ status }: { status: AsyncStatus }) => useMinimumSkeletonTime(status), {
    initialProps: { status: initialStatus },
  });

const elapse = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

describe("useMinimumSkeletonTime", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("holds the loading state until the minimum has elapsed after an early ready", () => {
    const { result, rerender } = renderWithStatus("loading");

    elapse(50);
    rerender({ status: "ready" });
    expect(result.current).toBe("loading");

    elapse(MINIMUM_MS - 50 - 1);
    expect(result.current).toBe("loading");

    elapse(1);
    expect(result.current).toBe("ready");
  });

  it("shows ready at once when the load takes longer than the minimum", () => {
    const { result, rerender } = renderWithStatus("loading");

    elapse(400);
    rerender({ status: "ready" });

    expect(result.current).toBe("ready");
  });

  it("never shows the skeleton for a resource that starts ready", () => {
    const { result } = renderWithStatus("ready");

    expect(result.current).toBe("ready");
  });

  it("holds a failure that arrives early until the minimum has elapsed", () => {
    const { result, rerender } = renderWithStatus("loading");

    elapse(20);
    rerender({ status: "failed" });
    expect(result.current).toBe("loading");

    elapse(MINIMUM_MS - 20);
    expect(result.current).toBe("failed");
  });

  it("applies the minimum again when a retry starts loading after a failure", () => {
    const { result, rerender } = renderWithStatus("loading");

    elapse(200);
    rerender({ status: "failed" });
    expect(result.current).toBe("failed");

    rerender({ status: "loading" });
    elapse(50);
    rerender({ status: "ready" });
    expect(result.current).toBe("loading");

    elapse(MINIMUM_MS - 50);
    expect(result.current).toBe("ready");
  });

  it("clears the pending release timer when unmounted", () => {
    const { rerender, unmount } = renderWithStatus("loading");

    elapse(50);
    rerender({ status: "ready" });
    expect(vi.getTimerCount()).toBe(1);

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
