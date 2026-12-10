// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useKeyboardInset } from "./use-keyboard-inset.js";

type FakeViewport = EventTarget & { height: number; offsetTop: number };

const LAYOUT_HEIGHT = 800;

const installViewport = (viewport: FakeViewport | undefined): void => {
  Object.defineProperty(window, "visualViewport", { value: viewport, configurable: true });
};

const createFakeViewport = (height: number): FakeViewport =>
  Object.assign(new EventTarget(), { height, offsetTop: 0 });

describe("useKeyboardInset", () => {
  beforeEach(() => {
    Object.defineProperty(window, "innerHeight", { value: LAYOUT_HEIGHT, configurable: true });
  });

  afterEach(() => installViewport(undefined));

  it("reports the covered height and follows resize and scroll events", () => {
    const viewport = createFakeViewport(800);
    installViewport(viewport);
    const { result } = renderHook(() => useKeyboardInset(true));
    expect(result.current).toBe(0);

    act(() => {
      viewport.height = 500;
      viewport.dispatchEvent(new Event("resize"));
    });
    expect(result.current).toBe(300);

    act(() => {
      viewport.offsetTop = 100;
      viewport.dispatchEvent(new Event("scroll"));
    });
    expect(result.current).toBe(200);
  });

  it("stops listening when unmounted", () => {
    const viewport = createFakeViewport(500);
    installViewport(viewport);
    const { result, unmount } = renderHook(() => useKeyboardInset(true));
    expect(result.current).toBe(300);
    unmount();
    viewport.height = 800;
    act(() => viewport.dispatchEvent(new Event("resize")));
    expect(result.current).toBe(300);
  });

  it("stays at 0 when disabled", () => {
    const viewport = createFakeViewport(500);
    installViewport(viewport);
    const { result } = renderHook(() => useKeyboardInset(false));
    expect(result.current).toBe(0);
  });

  it("stays at 0 when the visual viewport is not supported", () => {
    installViewport(undefined);
    const { result } = renderHook(() => useKeyboardInset(true));
    expect(result.current).toBe(0);
  });
});
