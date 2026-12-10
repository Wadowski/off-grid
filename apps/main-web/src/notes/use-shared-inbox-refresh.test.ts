// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useNotificationsInboxContext } from "../notifications/inbox-context/use-notifications-inbox-context.js";
import { useSharedInboxRefresh } from "./use-shared-inbox-refresh.js";

vi.mock("../notifications/inbox-context/use-notifications-inbox-context.js", () => ({
  useNotificationsInboxContext: vi.fn(),
}));

const item = (id: string, type: string) => ({ id, type }) as never;

const useInboxItems = (items: readonly unknown[]) => {
  vi.mocked(useNotificationsInboxContext).mockReturnValue({ items } as never);
};

describe("useSharedInboxRefresh", () => {
  beforeEach(() => {
    vi.mocked(useNotificationsInboxContext).mockReset();
  });

  it("does not refresh for the notices that are already in the inbox when the page opens", () => {
    const refresh = vi.fn();
    useInboxItems([item("n1", "note-shared")]);
    renderHook(() => useSharedInboxRefresh(refresh));
    expect(refresh).not.toHaveBeenCalled();
  });

  it("refreshes when a new note-shared notice arrives", () => {
    const refresh = vi.fn();
    useInboxItems([item("n1", "note-shared")]);
    const { rerender } = renderHook(() => useSharedInboxRefresh(refresh));
    useInboxItems([item("n2", "note-shared"), item("n1", "note-shared")]);
    rerender();
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("ignores notices of other types", () => {
    const refresh = vi.fn();
    useInboxItems([]);
    const { rerender } = renderHook(() => useSharedInboxRefresh(refresh));
    useInboxItems([item("n3", "password-changed")]);
    rerender();
    expect(refresh).not.toHaveBeenCalled();
  });
});
