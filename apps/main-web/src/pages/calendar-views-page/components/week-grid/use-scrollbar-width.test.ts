// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useScrollbarWidth } from "./use-scrollbar-width.js";

const createdObservers: FakeResizeObserver[] = [];

class FakeResizeObserver {
  readonly observe = vi.fn();
  readonly disconnect = vi.fn();

  constructor(readonly callback: () => void) {
    createdObservers.push(this);
  }
}

const scrollerWithWidths = (offsetWidth: number, clientWidth: number) => ({
  offsetWidth,
  clientWidth,
});

describe("useScrollbarWidth", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    createdObservers.length = 0;
  });

  it("returns the width of the vertical scrollbar of the element", () => {
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    const scroller = scrollerWithWidths(300, 285);
    const ref = { current: scroller as HTMLElement };

    const { result } = renderHook(() => useScrollbarWidth(ref));

    expect(result.current).toBe(15);
  });

  it("measures again when the element is resized", () => {
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    const scroller = scrollerWithWidths(300, 285);
    const ref = { current: scroller as HTMLElement };
    const { result } = renderHook(() => useScrollbarWidth(ref));

    scroller.clientWidth = 290;
    act(() => createdObservers[0]?.callback());

    expect(result.current).toBe(10);
  });

  it("observes the element once and does not subscribe again on rerender", () => {
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    const scroller = scrollerWithWidths(300, 285);
    const ref = { current: scroller as HTMLElement };
    const { rerender } = renderHook(() => useScrollbarWidth(ref));

    rerender();
    rerender();

    expect(createdObservers).toHaveLength(1);
    expect(createdObservers[0]?.observe).toHaveBeenCalledTimes(1);
  });

  it("stops observing the element on unmount", () => {
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    const scroller = scrollerWithWidths(300, 285);
    const ref = { current: scroller as HTMLElement };
    const { unmount } = renderHook(() => useScrollbarWidth(ref));

    unmount();

    expect(createdObservers[0]?.disconnect).toHaveBeenCalledTimes(1);
  });
});
