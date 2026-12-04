// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { IdentifiedItem } from "./types.js";
import { useExitingItems } from "./use-exiting-items.js";

const itemNamed = (id: string): IdentifiedItem => ({ id });

const summaryOf = (rows: ReturnType<typeof useExitingItems<IdentifiedItem>>["rows"]) =>
  rows.map((row) => `${row.id}:${row.exiting ? "exiting" : "live"}`);

describe("useExitingItems", () => {
  it("keeps a removed item in its place, marked as exiting, until it is removed", () => {
    const { result, rerender } = renderHook(({ items }) => useExitingItems(items), {
      initialProps: { items: [itemNamed("a"), itemNamed("b"), itemNamed("c")] },
    });

    rerender({ items: [itemNamed("a"), itemNamed("c")] });

    expect(summaryOf(result.current.rows)).toEqual(["a:live", "b:exiting", "c:live"]);
  });

  it("drops an item once its exit has ended", () => {
    const { result, rerender } = renderHook(({ items }) => useExitingItems(items), {
      initialProps: { items: [itemNamed("a"), itemNamed("b")] },
    });
    rerender({ items: [itemNamed("a")] });

    act(() => {
      result.current.removeExited("b");
    });

    expect(summaryOf(result.current.rows)).toEqual(["a:live"]);
  });

  it("places a new item after the item before it", () => {
    const { result, rerender } = renderHook(({ items }) => useExitingItems(items), {
      initialProps: { items: [itemNamed("a"), itemNamed("c")] },
    });

    rerender({ items: [itemNamed("a"), itemNamed("b"), itemNamed("c")] });

    expect(summaryOf(result.current.rows)).toEqual(["a:live", "b:live", "c:live"]);
  });
});
