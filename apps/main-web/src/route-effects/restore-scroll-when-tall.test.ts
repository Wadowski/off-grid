// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { restoreScrollWhenTall } from "./restore-scroll-when-tall.js";

const setPageHeight = (height: number) => {
  Object.defineProperty(document.documentElement, "scrollHeight", {
    configurable: true,
    get: () => height,
  });
};

const captureResizes = () => {
  const captured = {
    callback: null as (() => void) | null,
    disconnect: vi.fn(),
  };
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        captured.callback = callback;
      }
      observe() {}
      disconnect() {
        captured.disconnect();
      }
    },
  );
  return captured;
};

describe("restoreScrollWhenTall", () => {
  let scrollTo: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    scrollTo = vi.fn();
    window.scrollTo = scrollTo as unknown as typeof window.scrollTo;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete (document.documentElement as unknown as Record<string, unknown>).scrollHeight;
  });

  it("scrolls at once when the page is already tall enough", () => {
    setPageHeight(3000);
    const onRestored = vi.fn();

    restoreScrollWhenTall(400, onRestored);

    expect(scrollTo).toHaveBeenCalledWith(0, 400);
    expect(onRestored).toHaveBeenCalledOnce();
  });

  it("waits for the content to grow before scrolling", () => {
    setPageHeight(500);
    const captured = captureResizes();
    const onRestored = vi.fn();

    restoreScrollWhenTall(400, onRestored);
    expect(scrollTo).not.toHaveBeenCalled();

    setPageHeight(3000);
    captured.callback?.();

    expect(scrollTo).toHaveBeenCalledWith(0, 400);
    expect(onRestored).toHaveBeenCalledOnce();
    expect(captured.disconnect).toHaveBeenCalled();
  });

  it("stops waiting when cancelled", () => {
    setPageHeight(500);
    const captured = captureResizes();

    const cancel = restoreScrollWhenTall(400, vi.fn());
    cancel();

    expect(captured.disconnect).toHaveBeenCalled();
  });
});
