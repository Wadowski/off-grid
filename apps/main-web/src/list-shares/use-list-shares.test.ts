// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { ApiError } from "@offgrid/api-client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../api/web-api-client.js";
import { useListShares } from "./use-list-shares.js";

vi.mock("../api/web-api-client.js", () => ({
  webListsClient: {
    listListShares: vi.fn(),
    shareList: vi.fn(),
    updateListShare: vi.fn(),
    removeListShare: vi.fn(),
  },
}));

const SHARE = {
  listId: "list-1",
  sharedWithUserId: "user-ben",
  sharedWithDisplayName: "Ben",
  accessType: "view",
};

describe("useListShares", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(webListsClient.listListShares).mockResolvedValue({ shares: [SHARE] } as never);
  });

  it("loads the shares of the list", async () => {
    const { result } = renderHook(() => useListShares("list-1", undefined, true, vi.fn()));

    await waitFor(() => expect(result.current.loadStatus).toBe("ready"));

    expect(result.current.shares).toEqual([SHARE]);
    expect(webListsClient.listListShares).toHaveBeenCalledWith("list-1", undefined);
  });

  it("shares the list with the chosen person at the chosen level, then reloads", async () => {
    vi.mocked(webListsClient.shareList).mockResolvedValue({} as never);
    const { result } = renderHook(() => useListShares("list-1", undefined, true, vi.fn()));
    await waitFor(() => expect(result.current.loadStatus).toBe("ready"));

    let saved = false;
    await act(async () => {
      saved = await result.current.share("user-cara", "edit");
    });

    expect(saved).toBe(true);
    expect(webListsClient.shareList).toHaveBeenCalledWith(
      "list-1",
      { sharedWithUserId: "user-cara", accessType: "edit" },
      undefined,
    );
  });

  it("maps a refused person to the list's refusal message", async () => {
    vi.mocked(webListsClient.shareList).mockRejectedValue(new ApiError(400, "X", "refused"));
    const { result } = renderHook(() => useListShares("list-1", undefined, true, vi.fn()));
    await waitFor(() => expect(result.current.loadStatus).toBe("ready"));

    await act(async () => {
      await result.current.share("user-cara", "view");
    });

    expect(result.current.actionErrorTextId).toBe("lists.share.targetRefused");
  });

  it("calls back when the list can no longer be found", async () => {
    vi.mocked(webListsClient.removeListShare).mockRejectedValue(
      new ApiError(404, "NOT_FOUND", "missing"),
    );
    const onNotFound = vi.fn();
    const { result } = renderHook(() => useListShares("list-1", undefined, true, onNotFound));
    await waitFor(() => expect(result.current.loadStatus).toBe("ready"));

    act(() => {
      result.current.remove("user-ben");
    });

    await waitFor(() => expect(onNotFound).toHaveBeenCalledTimes(1));
    expect(result.current.actionErrorTextId).toBe("lists.share.notFound");
  });
});
