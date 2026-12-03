// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import type { FocusEvent } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useToastTimer } from "./use-toast-timer.js";

const DURATION_MS = 1000;

describe("useToastTimer", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("expires once the duration has passed", () => {
    const onExpire = vi.fn();
    renderHook(() => useToastTimer(DURATION_MS, onExpire, true));

    act(() => vi.advanceTimersByTime(DURATION_MS - 1));
    expect(onExpire).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(1));
    expect(onExpire).toHaveBeenCalledOnce();
  });

  it("does not run while the toast is not active", () => {
    const onExpire = vi.fn();
    renderHook(() => useToastTimer(DURATION_MS, onExpire, false));

    act(() => vi.advanceTimersByTime(DURATION_MS * 3));

    expect(onExpire).not.toHaveBeenCalled();
  });

  it("pauses while the pointer is over the toast and resumes with the time that was left", () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() => useToastTimer(DURATION_MS, onExpire, true));

    act(() => vi.advanceTimersByTime(400));
    act(() => result.current.onPointerEnter());
    act(() => vi.advanceTimersByTime(5000));
    expect(onExpire).not.toHaveBeenCalled();

    act(() => result.current.onPointerLeave());
    act(() => vi.advanceTimersByTime(599));
    expect(onExpire).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(1));
    expect(onExpire).toHaveBeenCalledOnce();
  });

  it("pauses while focus is inside the toast and resumes when focus leaves it", () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() => useToastTimer(DURATION_MS, onExpire, true));

    act(() => result.current.onFocus());
    act(() => vi.advanceTimersByTime(DURATION_MS * 2));
    expect(onExpire).not.toHaveBeenCalled();

    const container = document.createElement("div");
    const outside = document.createElement("button");
    act(() =>
      result.current.onBlur({
        currentTarget: container,
        relatedTarget: outside,
      } as unknown as FocusEvent<HTMLElement>),
    );
    act(() => vi.advanceTimersByTime(DURATION_MS));
    expect(onExpire).toHaveBeenCalledOnce();
  });

  it("keeps running while focus moves between controls inside the toast", () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() => useToastTimer(DURATION_MS, onExpire, true));
    const container = document.createElement("div");
    const inside = document.createElement("button");
    container.append(inside);

    act(() => result.current.onFocus());
    act(() =>
      result.current.onBlur({
        currentTarget: container,
        relatedTarget: inside,
      } as unknown as FocusEvent<HTMLElement>),
    );
    act(() => vi.advanceTimersByTime(DURATION_MS));

    expect(onExpire).not.toHaveBeenCalled();
  });

  it("does not fire again after it has expired and the pointer leaves", () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() => useToastTimer(DURATION_MS, onExpire, true));

    act(() => vi.advanceTimersByTime(DURATION_MS));
    act(() => result.current.onPointerEnter());
    act(() => result.current.onPointerLeave());
    act(() => vi.advanceTimersByTime(DURATION_MS));

    expect(onExpire).toHaveBeenCalledOnce();
  });

  it("stops the timer when it unmounts", () => {
    const onExpire = vi.fn();
    const { unmount } = renderHook(() => useToastTimer(DURATION_MS, onExpire, true));

    unmount();
    act(() => vi.advanceTimersByTime(DURATION_MS * 2));

    expect(onExpire).not.toHaveBeenCalled();
  });
});
