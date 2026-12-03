// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useRetainedItems } from "./use-retained-items.js";

describe("useRetainedItems", () => {
  it("returns the items while there are some", () => {
    const { result } = renderHook(({ items }) => useRetainedItems(items), {
      initialProps: { items: ["a", "b"] },
    });

    expect(result.current).toEqual(["a", "b"]);
  });

  it("keeps the last non-empty list once the items are empty", () => {
    const { result, rerender } = renderHook(({ items }) => useRetainedItems(items), {
      initialProps: { items: ["a", "b"] as readonly string[] },
    });

    rerender({ items: [] });

    expect(result.current).toEqual(["a", "b"]);
  });

  it("returns new items after an empty spell", () => {
    const { result, rerender } = renderHook(({ items }) => useRetainedItems(items), {
      initialProps: { items: ["a"] as readonly string[] },
    });
    rerender({ items: [] });

    rerender({ items: ["c"] });

    expect(result.current).toEqual(["c"]);
  });
});
