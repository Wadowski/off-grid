// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useSearchShortcut } from "./use-search-shortcut.js";

const pressKey = (init: KeyboardEventInit): KeyboardEvent => {
  const event = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init });
  document.dispatchEvent(event);
  return event;
};

describe("useSearchShortcut", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("calls the toggle once per Ctrl+K and prevents the browser's own shortcut", () => {
    const onToggle = vi.fn();
    renderHook(() => useSearchShortcut(onToggle));

    const event = pressKey({ key: "k", ctrlKey: true });

    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
  });

  it("ignores a shortcut that an editor already handled", () => {
    const onToggle = vi.fn();
    renderHook(() => useSearchShortcut(onToggle));
    const event = new KeyboardEvent("keydown", { key: "k", metaKey: true, cancelable: true });
    event.preventDefault();
    document.dispatchEvent(event);

    expect(onToggle).not.toHaveBeenCalled();
  });

  it("ignores keys that are not the search shortcut", () => {
    const onToggle = vi.fn();
    renderHook(() => useSearchShortcut(onToggle));

    const event = pressKey({ key: "j", ctrlKey: true });

    expect(onToggle).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
  });

  it("stops listening once unmounted", () => {
    const onToggle = vi.fn();
    const { unmount } = renderHook(() => useSearchShortcut(onToggle));
    unmount();

    pressKey({ key: "k", ctrlKey: true });

    expect(onToggle).not.toHaveBeenCalled();
  });
});
