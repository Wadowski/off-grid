// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useListReadOnly } from "./use-list-read-only.js";

const shared = vi.hoisted(() => ({ value: {} as Record<string, unknown> }));

vi.mock("../../list-shares/use-list-shared-with-me.js", () => ({
  useListSharedWithMe: () => shared.value,
}));

const groups = [
  {
    lists: [
      { id: "l1", accessType: "view" },
      { id: "l2", accessType: "edit" },
    ],
  },
];

describe("useListReadOnly", () => {
  it("is unresolved until the shared lists have loaded once", () => {
    shared.value = { hasLoaded: false, groups: [] };

    const { result } = renderHook(() => useListReadOnly("l1"));

    expect(result.current).toEqual({
      readOnly: false,
      isResolved: false,
      canManage: false,
    });
  });

  it("is read-only for a list shared for viewing", () => {
    shared.value = { hasLoaded: true, groups };

    const { result } = renderHook(() => useListReadOnly("l1"));

    expect(result.current).toEqual({ readOnly: true, isResolved: true, canManage: false });
  });

  it("lets an edit sharee change items but not manage the list", () => {
    shared.value = { hasLoaded: true, groups };

    const { result } = renderHook(() => useListReadOnly("l2"));

    expect(result.current).toEqual({ readOnly: false, isResolved: true, canManage: false });
  });

  it("lets the owner or a family member manage a list nobody shared with them", () => {
    shared.value = { hasLoaded: true, groups };

    const { result } = renderHook(() => useListReadOnly("l3"));

    expect(result.current.canManage).toBe(true);
  });
});
