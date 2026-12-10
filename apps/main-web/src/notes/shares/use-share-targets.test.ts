// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { webNotesClient } from "../../api/web-api-client.js";
import { useShareTargets } from "./use-share-targets.js";

vi.mock("../../api/web-api-client.js", () => ({
  webNotesClient: { listNoteShareTargets: vi.fn() },
}));

const page = (userIds: string[], nextCursor: string | null = null) => ({
  users: userIds.map((userId) => ({ userId, displayName: userId })),
  nextCursor,
});

describe("useShareTargets", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("loads the first page and hides people already shared with", async () => {
    vi.mocked(webNotesClient.listNoteShareTargets).mockResolvedValue(
      page(["ben", "cara"]) as never,
    );
    const { result } = renderHook(() => useShareTargets("family-1", ["ben"]));
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.targets.map((target) => target.userId)).toEqual(["cara"]);
  });

  it("appends the next page when loading more", async () => {
    vi.mocked(webNotesClient.listNoteShareTargets)
      .mockResolvedValueOnce(page(["ben"], "next") as never)
      .mockResolvedValueOnce(page(["cara"]) as never);
    const { result } = renderHook(() => useShareTargets(undefined, []));
    await waitFor(() => expect(result.current.nextCursor).toBe("next"));
    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.targets).toHaveLength(2));
    expect(result.current.nextCursor).toBeNull();
  });

  it("reports a failed search", async () => {
    vi.mocked(webNotesClient.listNoteShareTargets).mockRejectedValue(new TypeError("offline"));
    const { result } = renderHook(() => useShareTargets(undefined, []));
    await waitFor(() => expect(result.current.status).toBe("failed"));
  });
});
