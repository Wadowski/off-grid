// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { UploadItem } from "./types.js";
import { useExitingItems } from "./use-exiting-items.js";

const itemNamed = (id: string): UploadItem => ({
  id,
  familyId: null,
  name: `${id}.txt`,
  mimeType: "text/plain",
  sizeBytes: 1,
  driveId: "3a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d" as UploadItem["driveId"],
  folderId: null,
  fileId: null,
  status: "done",
  percent: 100,
  errorTextId: null,
  file: null,
});

const summaryOf = (rows: ReturnType<typeof useExitingItems>["rows"]) =>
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
