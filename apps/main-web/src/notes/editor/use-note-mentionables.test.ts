// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { webNotesClient } from "../../api/web-api-client.js";
import { useNoteMentionables } from "./use-note-mentionables.js";

vi.mock("../../api/web-api-client.js", () => ({
  webNotesClient: { listNoteMentionables: vi.fn() },
}));

const BEN = { userId: "ben", displayName: "Ben" };

describe("useNoteMentionables", () => {
  beforeEach(() => {
    vi.mocked(webNotesClient.listNoteMentionables).mockReset();
  });

  it("loads the people of the note audience for the note and family", async () => {
    vi.mocked(webNotesClient.listNoteMentionables).mockResolvedValue({ users: [BEN] } as never);

    const { result } = renderHook(() => useNoteMentionables("note-1", "family-1"));

    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.people).toEqual([BEN]);
    expect(webNotesClient.listNoteMentionables).toHaveBeenCalledWith("note-1", "family-1");
  });

  it("treats a refused request as an empty list that is not an error", async () => {
    vi.mocked(webNotesClient.listNoteMentionables).mockRejectedValue(new Error("403"));

    const { result } = renderHook(() => useNoteMentionables("note-1", undefined));

    await waitFor(() => expect(result.current.status).toBe("failed"));
    expect(result.current.people).toEqual([]);
  });

  it("asks again on the next @ after a refused request", async () => {
    vi.mocked(webNotesClient.listNoteMentionables)
      .mockRejectedValueOnce(new Error("500"))
      .mockResolvedValueOnce({ users: [BEN] } as never);
    const { result } = renderHook(() => useNoteMentionables("note-1", undefined));
    await waitFor(() => expect(result.current.status).toBe("failed"));

    act(() => result.current.refreshIfStale());

    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.people).toEqual([BEN]);
    expect(webNotesClient.listNoteMentionables).toHaveBeenCalledTimes(2);
  });

  it("does not fetch again when the list is still fresh", async () => {
    vi.mocked(webNotesClient.listNoteMentionables).mockResolvedValue({ users: [BEN] } as never);
    const { result } = renderHook(() => useNoteMentionables("note-1", undefined));
    await waitFor(() => expect(result.current.status).toBe("ready"));

    act(() => result.current.refreshIfStale());

    expect(webNotesClient.listNoteMentionables).toHaveBeenCalledTimes(1);
  });
});
