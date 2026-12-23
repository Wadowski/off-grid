// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../api/web-api-client.js";
import { useListSharedWithMe } from "./use-list-shared-with-me.js";

vi.mock("../api/web-api-client.js", () => ({
  webListsClient: { listSharedWithMeLists: vi.fn() },
}));

const GROUP = {
  sharedByUserId: "user-ben",
  sharedByDisplayName: "Ben",
  lists: [
    {
      id: "list-1",
      title: "Trip",
      listType: "shopping",
      archived: false,
      accessType: "view",
      version: 1,
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
  ],
};

describe("useListSharedWithMe", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads the lists grouped by the person who shared them", async () => {
    vi.mocked(webListsClient.listSharedWithMeLists).mockResolvedValue({
      groups: [GROUP],
    } as never);

    const { result } = renderHook(() => useListSharedWithMe());

    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.groups).toEqual([GROUP]);
    expect(result.current.hasLoaded).toBe(true);
  });

  it("reports a failure when the lists cannot be loaded", async () => {
    vi.mocked(webListsClient.listSharedWithMeLists).mockRejectedValue(new TypeError("offline"));

    const { result } = renderHook(() => useListSharedWithMe());

    await waitFor(() => expect(result.current.status).toBe("failed"));
    expect(result.current.hasLoaded).toBe(false);
  });

  it("stays loaded when a later refresh fails", async () => {
    vi.mocked(webListsClient.listSharedWithMeLists)
      .mockResolvedValueOnce({ groups: [GROUP] } as never)
      .mockRejectedValue(new TypeError("offline"));
    const { result } = renderHook(() => useListSharedWithMe());
    await waitFor(() => expect(result.current.hasLoaded).toBe(true));

    await act(() => result.current.refresh());

    expect(result.current.status).toBe("failed");
    expect(result.current.hasLoaded).toBe(true);
  });
});
