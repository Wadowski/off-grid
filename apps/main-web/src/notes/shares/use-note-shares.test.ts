// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { webNotesClient } from "../../api/web-api-client.js";
import { useNoteShares } from "./use-note-shares.js";

vi.mock("../../api/web-api-client.js", () => ({
  webNotesClient: {
    listNoteShares: vi.fn(),
    shareNote: vi.fn(),
    updateNoteShare: vi.fn(),
    removeNoteShare: vi.fn(),
  },
}));

const SHARE = { sharedWithUserId: "ben", accessType: "view" };

const NEW_SHARE = { sharedWithUserId: "cara", accessType: "edit" };

const deferred = <T>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
};

const render = (onNotFound = vi.fn()) =>
  renderHook(() => useNoteShares("note-1", "family-1", true, onNotFound));

describe("useNoteShares", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(webNotesClient.listNoteShares).mockResolvedValue({ shares: [SHARE] } as never);
  });

  it("loads the shares of the note", async () => {
    const { result } = render();
    await waitFor(() => expect(result.current.loadStatus).toBe("ready"));
    expect(result.current.shares).toEqual([SHARE]);
    expect(webNotesClient.listNoteShares).toHaveBeenCalledWith("note-1", "family-1");
  });

  it("does not load when disabled", () => {
    renderHook(() => useNoteShares("note-1", undefined, false, vi.fn()));
    expect(webNotesClient.listNoteShares).not.toHaveBeenCalled();
  });

  it("reports a failed load", async () => {
    vi.mocked(webNotesClient.listNoteShares).mockRejectedValue(new TypeError("offline"));
    const { result } = render();
    await waitFor(() => expect(result.current.loadStatus).toBe("failed"));
  });

  it("shares a note with a person and reloads the list", async () => {
    vi.mocked(webNotesClient.shareNote).mockResolvedValue({} as never);
    const { result } = render();
    await waitFor(() => expect(result.current.loadStatus).toBe("ready"));
    let saved = false;
    await act(async () => {
      saved = await result.current.share("cara", "edit");
    });
    expect(saved).toBe(true);
    expect(webNotesClient.shareNote).toHaveBeenCalledWith(
      "note-1",
      { sharedWithUserId: "cara", accessType: "edit" },
      "family-1",
    );
  });

  it("maps a refused share to the refusal message", async () => {
    vi.mocked(webNotesClient.shareNote).mockRejectedValue(
      new ApiError(400, "VALIDATION_FAILED", "x"),
    );
    const { result } = render();
    await waitFor(() => expect(result.current.loadStatus).toBe("ready"));
    await act(async () => {
      await result.current.share("anna", "view");
    });
    expect(result.current.actionErrorTextId).toBe("notes.share.targetRefused");
  });

  it("reloads the list when a change is forbidden", async () => {
    vi.mocked(webNotesClient.updateNoteShare).mockRejectedValue(
      new ApiError(403, "FORBIDDEN", "x"),
    );
    const { result } = render();
    await waitFor(() => expect(result.current.loadStatus).toBe("ready"));
    await act(async () => {
      result.current.changeLevel("ben", "edit");
    });
    await waitFor(() => expect(result.current.actionErrorTextId).toBe("notes.share.forbidden"));
    expect(webNotesClient.listNoteShares).toHaveBeenCalledTimes(2);
  });

  it("closes through onNotFound when the note is gone", async () => {
    vi.mocked(webNotesClient.removeNoteShare).mockRejectedValue(
      new ApiError(404, "NOT_FOUND", "x"),
    );
    const onNotFound = vi.fn();
    const { result } = render(onNotFound);
    await waitFor(() => expect(result.current.loadStatus).toBe("ready"));
    await act(async () => {
      result.current.remove("ben");
    });
    await waitFor(() => expect(onNotFound).toHaveBeenCalled());
    expect(result.current.actionErrorTextId).toBe("notes.share.notFound");
  });

  it("ignores a response for the previous note after the note changes", async () => {
    const previous = deferred<{ shares: unknown[] }>();
    vi.mocked(webNotesClient.listNoteShares)
      .mockReturnValueOnce(previous.promise as never)
      .mockResolvedValueOnce({ shares: [NEW_SHARE] } as never);
    const { result, rerender } = renderHook(
      ({ noteId }) => useNoteShares(noteId, "family-1", true, vi.fn()),
      { initialProps: { noteId: "note-1" } },
    );
    rerender({ noteId: "note-2" });
    await waitFor(() => expect(result.current.loadStatus).toBe("ready"));
    await act(async () => previous.resolve({ shares: [SHARE] }));
    expect(result.current.shares).toEqual([NEW_SHARE]);
  });

  it("shows loading and no shares while a new note loads", async () => {
    const { result, rerender } = renderHook(
      ({ noteId }) => useNoteShares(noteId, "family-1", true, vi.fn()),
      { initialProps: { noteId: "note-1" } },
    );
    await waitFor(() => expect(result.current.loadStatus).toBe("ready"));
    vi.mocked(webNotesClient.listNoteShares).mockReturnValueOnce(
      new Promise<never>(() => undefined),
    );
    rerender({ noteId: "note-2" });
    expect(result.current.loadStatus).toBe("loading");
    expect(result.current.shares).toEqual([]);
  });

  it("does not write state after unmount", async () => {
    const pending = deferred<{ shares: unknown[] }>();
    vi.mocked(webNotesClient.listNoteShares).mockReturnValueOnce(pending.promise as never);
    const { result, unmount } = render();
    unmount();
    await act(async () => pending.resolve({ shares: [SHARE] }));
    expect(result.current.loadStatus).toBe("loading");
    expect(result.current.shares).toEqual([]);
  });

  it("removes a share", async () => {
    vi.mocked(webNotesClient.removeNoteShare).mockResolvedValue(undefined);
    const { result } = render();
    await waitFor(() => expect(result.current.loadStatus).toBe("ready"));
    await act(async () => {
      result.current.remove("ben");
    });
    expect(webNotesClient.removeNoteShare).toHaveBeenCalledWith("note-1", "ben", "family-1");
  });
});
