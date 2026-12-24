// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { buildListItem } from "./test/list-item-fixtures.js";
import { useListDetailScreen } from "./use-list-detail-screen.js";

const subject = vi.hoisted(() => ({
  detail: { resource: { status: "ready", list: { ownerFamilyId: null } } } as {
    resource: { status: string; list?: { ownerFamilyId: string | null } };
  },
  items: { state: { status: "ready", items: [] as unknown[] } },
  readOnly: false,
  isResolved: true,
}));

vi.mock("./use-list-detail.js", () => ({ useListDetail: () => subject.detail }));
vi.mock("./use-list-items.js", () => ({
  useListItems: () => ({ ...subject.items, reload: vi.fn() }),
}));
vi.mock("./use-list-item-actions.js", () => ({ useListItemActions: () => ({}) }));
vi.mock("./use-list-assignees.js", () => ({ useListAssignees: () => [] }));
vi.mock("./use-list-read-only.js", () => ({
  useListReadOnly: () => ({ readOnly: subject.readOnly, isResolved: subject.isResolved }),
}));

describe("useListDetailScreen", () => {
  it("is ready once the list and its items have loaded", () => {
    subject.detail = { resource: { status: "ready", list: { ownerFamilyId: null } } };
    subject.items = { state: { status: "ready", items: [] } };

    const { result } = renderHook(() => useListDetailScreen("l1"));

    expect(result.current.isReady).toBe(true);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isFailed).toBe(false);
  });

  it("is loading while either the list or its items are loading", () => {
    subject.detail = { resource: { status: "ready", list: { ownerFamilyId: null } } };
    subject.items = { state: { status: "loading", items: [] } };

    const { result } = renderHook(() => useListDetailScreen("l1"));

    expect(result.current.isLoading).toBe(true);
    expect(result.current.isReady).toBe(false);
  });

  it("is failed when the list fails to load", () => {
    subject.detail = { resource: { status: "failed" } };
    subject.items = { state: { status: "ready", items: [] } };

    const { result } = renderHook(() => useListDetailScreen("l1"));

    expect(result.current.isFailed).toBe(true);
    expect(result.current.isReady).toBe(false);
  });

  it("allows creating an event only once edit access is confirmed", () => {
    const canCreate = (isResolved: boolean, readOnly: boolean) => {
      subject.isResolved = isResolved;
      subject.readOnly = readOnly;
      return renderHook(() => useListDetailScreen("l1")).result.current.canCreateEvent;
    };

    expect(canCreate(false, false)).toBe(false);
    expect(canCreate(true, true)).toBe(false);
    expect(canCreate(true, false)).toBe(true);
  });

  it("groups the items into open and done", () => {
    subject.detail = { resource: { status: "ready", list: { ownerFamilyId: null } } };
    subject.items = {
      state: {
        status: "ready",
        items: [
          buildListItem({ id: "a" as never, status: "to_buy", checked: false }),
          buildListItem({ id: "b" as never, status: "bought", checked: true }),
        ],
      },
    };

    const { result } = renderHook(() => useListDetailScreen("l1"));

    expect(result.current.groups.open.map((item) => item.id)).toEqual(["a"]);
    expect(result.current.groups.done.map((item) => item.id)).toEqual(["b"]);
  });
});
