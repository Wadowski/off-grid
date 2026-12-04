// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useEnteringIds } from "./use-entering-ids.js";

describe("useEnteringIds", () => {
  it("treats the ids of the first render as already shown", () => {
    const { result } = renderHook(({ ids }) => useEnteringIds(ids), {
      initialProps: { ids: ["a", "b"] },
    });

    expect([...result.current.enteringIds]).toEqual([]);
  });

  it("marks an id added after the first render as entering", () => {
    const { result, rerender } = renderHook(({ ids }) => useEnteringIds(ids), {
      initialProps: { ids: ["a"] },
    });

    rerender({ ids: ["a", "b"] });

    expect([...result.current.enteringIds]).toEqual(["b"]);
  });

  it("stops marking an id once it has entered", () => {
    const { result, rerender } = renderHook(({ ids }) => useEnteringIds(ids), {
      initialProps: { ids: ["a"] },
    });
    rerender({ ids: ["a", "b"] });

    act(() => {
      result.current.markEntered("b");
    });

    expect([...result.current.enteringIds]).toEqual([]);
  });

  it("does not mark an id again when a re-render keeps it", () => {
    const { result, rerender } = renderHook(({ ids }) => useEnteringIds(ids), {
      initialProps: { ids: ["a"] },
    });
    rerender({ ids: ["a", "b"] });
    act(() => {
      result.current.markEntered("b");
    });

    rerender({ ids: ["a", "b"] });

    expect([...result.current.enteringIds]).toEqual([]);
  });

  it("does not mark the ids that fill an empty list as entering", () => {
    const { result, rerender } = renderHook(({ ids }) => useEnteringIds(ids), {
      initialProps: { ids: [] as string[] },
    });

    rerender({ ids: ["a", "b"] });

    expect([...result.current.enteringIds]).toEqual([]);
  });

  it("marks an id added to a non-empty list as entering", () => {
    const { result, rerender } = renderHook(({ ids }) => useEnteringIds(ids), {
      initialProps: { ids: ["a"] },
    });

    rerender({ ids: ["a", "b"] });

    expect([...result.current.enteringIds]).toEqual(["b"]);
  });
});
