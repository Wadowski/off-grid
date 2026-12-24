// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useListReadOnly } from "./use-list-read-only.js";

const shared = vi.hoisted(() => ({ value: {} as Record<string, unknown> }));

vi.mock("../../list-shares/use-list-shared-with-me.js", () => ({
  useListSharedWithMe: () => shared.value,
}));
vi.mock("../../session/use-session.js", () => ({
  useSession: () => ({ status: "signedIn", user: { id: "me" } }),
}));
vi.mock("react-router-dom", () => ({
  useOutletContext: () => ({ families: [{ id: "home", name: "Home" }] }),
}));

const groups = [
  {
    lists: [
      { id: "l1", accessType: "view" },
      { id: "l2", accessType: "edit" },
    ],
  },
];

const someoneElses = { ownerUserId: "other", ownerFamilyId: null };
const mine = { ownerUserId: "me", ownerFamilyId: null };
const ourFamilys = { ownerUserId: null, ownerFamilyId: "home" };

describe("useListReadOnly", () => {
  it("is unresolved for someone else's list until the shared lists have loaded", () => {
    shared.value = { hasLoaded: false, groups: [] };

    const { result } = renderHook(() => useListReadOnly("l1", someoneElses));

    expect(result.current).toEqual({ readOnly: false, isResolved: false, canManage: false });
  });

  it("is read-only for a list shared for viewing", () => {
    shared.value = { hasLoaded: true, groups };

    const { result } = renderHook(() => useListReadOnly("l1", someoneElses));

    expect(result.current).toEqual({ readOnly: true, isResolved: true, canManage: false });
  });

  it("lets an edit sharee change items but not manage the list", () => {
    shared.value = { hasLoaded: true, groups };

    const { result } = renderHook(() => useListReadOnly("l2", someoneElses));

    expect(result.current).toEqual({ readOnly: false, isResolved: true, canManage: false });
  });

  it("lets a family member manage the family list even when it is also shared with them", () => {
    shared.value = { hasLoaded: true, groups };

    const { result } = renderHook(() => useListReadOnly("l1", ourFamilys));

    expect(result.current).toEqual({ readOnly: false, isResolved: true, canManage: true });
  });

  it("lets the owner manage their list when the shared lists cannot be loaded", () => {
    shared.value = { hasLoaded: false, groups: [] };

    const { result } = renderHook(() => useListReadOnly("l3", mine));

    expect(result.current).toEqual({ readOnly: false, isResolved: true, canManage: true });
  });

  it("offers no management while the list is loading", () => {
    shared.value = { hasLoaded: true, groups };

    const { result } = renderHook(() => useListReadOnly("l3", null));

    expect(result.current.canManage).toBe(false);
  });
});
