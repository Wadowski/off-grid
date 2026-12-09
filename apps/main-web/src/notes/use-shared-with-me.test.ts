// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useNotificationsInboxContext } from "../notifications/inbox-context/use-notifications-inbox-context.js";
import { loadSharedWithMe } from "./load-shared-with-me.js";
import { useSharedWithMe } from "./use-shared-with-me.js";

vi.mock("./load-shared-with-me.js", () => ({ loadSharedWithMe: vi.fn() }));
vi.mock("../notifications/inbox-context/use-notifications-inbox-context.js", () => ({
  useNotificationsInboxContext: vi.fn(() => ({ items: [], sharedNotesSignal: 0 })),
}));

const sharedGroup = (sharer: string) => ({
  sharedByUserId: `user-${sharer}`,
  sharedByDisplayName: sharer,
  notes: [],
});

describe("useSharedWithMe", () => {
  beforeEach(() => {
    vi.mocked(loadSharedWithMe).mockReset();
  });

  it("loads the groups of notes shared with the person and marks them ready", async () => {
    vi.mocked(loadSharedWithMe).mockResolvedValue([sharedGroup("Anna") as never]);
    const { result } = renderHook(() => useSharedWithMe());
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.groups).toEqual([sharedGroup("Anna")]);
  });

  it("marks the section failed when the load fails", async () => {
    vi.mocked(loadSharedWithMe).mockRejectedValue(new Error("down"));
    const { result } = renderHook(() => useSharedWithMe());
    await waitFor(() => expect(result.current.status).toBe("failed"));
  });

  it("loads again and shows the groups when retry is called after a failure", async () => {
    vi.mocked(loadSharedWithMe).mockRejectedValueOnce(new Error("down"));
    const { result } = renderHook(() => useSharedWithMe());
    await waitFor(() => expect(result.current.status).toBe("failed"));
    vi.mocked(loadSharedWithMe).mockResolvedValueOnce([sharedGroup("Ben") as never]);
    await act(() => result.current.retry());
    expect(result.current.status).toBe("ready");
    expect(result.current.groups).toEqual([sharedGroup("Ben")]);
  });

  it("keeps the groups on screen while a refresh runs", async () => {
    vi.mocked(loadSharedWithMe).mockResolvedValueOnce([sharedGroup("Anna") as never]);
    const { result } = renderHook(() => useSharedWithMe());
    await waitFor(() => expect(result.current.status).toBe("ready"));
    let finishRefresh: (value: never[]) => void = () => undefined;
    vi.mocked(loadSharedWithMe).mockReturnValueOnce(
      new Promise((resolve) => {
        finishRefresh = resolve;
      }),
    );
    act(() => {
      void result.current.refresh();
    });
    expect(result.current.status).toBe("ready");
    expect(result.current.groups).toEqual([sharedGroup("Anna")]);
    await act(async () => {
      finishRefresh([]);
    });
    expect(result.current.groups).toEqual([]);
  });

  it("keeps only the answer of the latest refresh", async () => {
    vi.mocked(loadSharedWithMe).mockResolvedValueOnce([]);
    const { result } = renderHook(() => useSharedWithMe());
    await waitFor(() => expect(result.current.status).toBe("ready"));
    let resolveOld: (value: never[]) => void = () => undefined;
    vi.mocked(loadSharedWithMe)
      .mockReturnValueOnce(
        new Promise((resolve) => {
          resolveOld = resolve;
        }),
      )
      .mockResolvedValueOnce([sharedGroup("Cara") as never]);
    act(() => {
      void result.current.refresh();
    });
    await act(() => result.current.refresh());
    await act(async () => {
      resolveOld([sharedGroup("Old") as never]);
    });
    expect(result.current.groups).toEqual([sharedGroup("Cara")]);
  });
});

describe("useSharedWithMe live signal", () => {
  it("refreshes the shared notes when the stream reports a removed share", async () => {
    vi.mocked(loadSharedWithMe).mockResolvedValue([]);
    const { result, rerender } = renderHook(() => useSharedWithMe());
    await waitFor(() => expect(result.current.status).toBe("ready"));
    const callsBefore = vi.mocked(loadSharedWithMe).mock.calls.length;
    vi.mocked(useNotificationsInboxContext).mockReturnValue({
      items: [],
      sharedNotesSignal: 1,
    } as never);
    rerender();
    await waitFor(() =>
      expect(vi.mocked(loadSharedWithMe).mock.calls.length).toBe(callsBefore + 1),
    );
  });
});
