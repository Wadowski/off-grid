// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useDiscardGuard } from "./use-discard-guard.js";

describe("useDiscardGuard", () => {
  it("closes at once when nothing is unsaved", () => {
    const close = vi.fn();
    const { result } = renderHook(() => useDiscardGuard({ dirty: false, close }));

    act(() => result.current.requestClose());

    expect(close).toHaveBeenCalledTimes(1);
    expect(result.current.confirmOpen).toBe(false);
  });

  it("asks for confirmation instead of closing when there are unsaved changes", () => {
    const close = vi.fn();
    const { result } = renderHook(() => useDiscardGuard({ dirty: true, close }));

    act(() => result.current.requestClose());

    expect(close).not.toHaveBeenCalled();
    expect(result.current.confirmOpen).toBe(true);
  });

  it("keeps editing without closing and hides the confirmation", () => {
    const close = vi.fn();
    const { result } = renderHook(() => useDiscardGuard({ dirty: true, close }));
    act(() => result.current.requestClose());

    act(() => result.current.keepEditing());

    expect(close).not.toHaveBeenCalled();
    expect(result.current.confirmOpen).toBe(false);
  });

  it("discards the changes and closes", () => {
    const close = vi.fn();
    const { result } = renderHook(() => useDiscardGuard({ dirty: true, close }));
    act(() => result.current.requestClose());

    act(() => result.current.discard());

    expect(close).toHaveBeenCalledTimes(1);
    expect(result.current.confirmOpen).toBe(false);
  });
});
