// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webNotesClient } from "../../api/web-api-client.js";
import { NOTE_AUTOSAVE_DEBOUNCE_MS } from "../constants.js";
import { notifyNotesChanged } from "../notify-notes-changed.js";
import { useNoteEditor } from "./use-note-editor.js";

vi.mock("../../api/web-api-client.js", () => ({
  webNotesClient: { getNote: vi.fn(), updateNote: vi.fn(), createNote: vi.fn() },
}));

vi.mock("../notify-notes-changed.js", () => ({ notifyNotesChanged: vi.fn() }));

const noteOf = (overrides: Record<string, unknown> = {}) => ({
  id: "note-1",
  title: "Gift ideas",
  content: "Wooden spoon",
  version: 3,
  access: "edit",
  folderId: "folder-7",
  ...overrides,
});

const AUTOSAVE_WAIT = NOTE_AUTOSAVE_DEBOUNCE_MS + 1;

const settle = async (ms = 0) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
};

const openEditor = async (note = noteOf(), owner = "personal") => {
  vi.mocked(webNotesClient.getNote).mockResolvedValue(note as never);
  const rendered = renderHook(() => useNoteEditor("note-1", owner));
  await settle();
  return rendered;
};

describe("useNoteEditor", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(webNotesClient.getNote).mockReset();
    vi.mocked(webNotesClient.updateNote).mockReset();
    vi.mocked(webNotesClient.createNote).mockReset();
    vi.mocked(notifyNotesChanged).mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("loads the note and starts with its title and content as the draft", async () => {
    const { result } = await openEditor();
    expect(result.current.loadStatus).toBe("ready");
    expect(result.current.draft).toEqual({ title: "Gift ideas", content: "Wooden spoon" });
    expect(result.current.saveStatus).toBe("saved");
    expect(webNotesClient.getNote).toHaveBeenCalledWith("note-1", undefined);
  });

  it("reports notFound when the note does not exist", async () => {
    vi.mocked(webNotesClient.getNote).mockRejectedValue(new ApiError(404, "NOT_FOUND", "x"));
    const { result } = renderHook(() => useNoteEditor("note-1", "personal"));
    await settle();
    expect(result.current.loadStatus).toBe("notFound");
  });

  it("coalesces typing into one update with the latest text and the loaded version", async () => {
    vi.mocked(webNotesClient.updateNote).mockResolvedValue(noteOf({ version: 4 }) as never);
    const { result } = await openEditor();
    act(() => result.current.setContent("Wooden spoon and"));
    act(() => result.current.setContent("Wooden spoon and a scarf"));
    expect(result.current.saveStatus).toBe("dirty");
    await settle(AUTOSAVE_WAIT);
    expect(webNotesClient.updateNote).toHaveBeenCalledTimes(1);
    expect(webNotesClient.updateNote).toHaveBeenCalledWith(
      "note-1",
      { expectedVersion: 3, content: "Wooden spoon and a scarf" },
      undefined,
    );
    expect(result.current.saveStatus).toBe("saved");
    expect(notifyNotesChanged).toHaveBeenCalled();
  });

  it("saves right away on flush without waiting for the debounce", async () => {
    vi.mocked(webNotesClient.updateNote).mockResolvedValue(noteOf({ version: 4 }) as never);
    const { result } = await openEditor();
    act(() => result.current.setTitle("Birthday"));
    act(() => result.current.flush());
    await settle();
    expect(webNotesClient.updateNote).toHaveBeenCalledWith(
      "note-1",
      { expectedVersion: 3, title: "Birthday" },
      undefined,
    );
  });

  it("keeps at most one save in flight and sends the edits made meanwhile with the returned version", async () => {
    let resolveFirst: (value: unknown) => void = () => undefined;
    vi.mocked(webNotesClient.updateNote)
      .mockImplementationOnce(() => new Promise((resolve) => (resolveFirst = resolve)) as never)
      .mockResolvedValueOnce(noteOf({ version: 5 }) as never);
    const { result } = await openEditor();
    act(() => result.current.setContent("first"));
    await settle(AUTOSAVE_WAIT);
    expect(result.current.saveStatus).toBe("saving");
    act(() => result.current.setContent("second"));
    await settle(AUTOSAVE_WAIT);
    expect(webNotesClient.updateNote).toHaveBeenCalledTimes(1);
    await act(async () => {
      resolveFirst(noteOf({ version: 4, content: "first" }));
    });
    await settle();
    expect(webNotesClient.updateNote).toHaveBeenLastCalledWith(
      "note-1",
      { expectedVersion: 4, content: "second" },
      undefined,
    );
  });

  it("stops autosave on a version conflict and keeps the local draft", async () => {
    vi.mocked(webNotesClient.updateNote).mockRejectedValue(
      new ApiError(409, "VERSION_CONFLICT", "conflict", { currentVersion: 4 }),
    );
    const { result } = await openEditor();
    act(() => result.current.setContent("local edit"));
    await settle(AUTOSAVE_WAIT);
    expect(result.current.saveStatus).toBe("conflict");
    expect(result.current.draft.content).toBe("local edit");
    act(() => result.current.setContent("more local edit"));
    await settle(AUTOSAVE_WAIT);
    expect(webNotesClient.updateNote).toHaveBeenCalledTimes(1);
  });

  it("reload fetches the note again and drops the local edits", async () => {
    vi.mocked(webNotesClient.updateNote).mockRejectedValue(
      new ApiError(409, "VERSION_CONFLICT", "conflict"),
    );
    const { result } = await openEditor();
    act(() => result.current.setContent("local edit"));
    await settle(AUTOSAVE_WAIT);
    vi.mocked(webNotesClient.getNote).mockResolvedValue(
      noteOf({ content: "Wooden spoon and a scarf", version: 4 }) as never,
    );
    act(() => result.current.reload());
    await settle();
    expect(result.current.saveStatus).toBe("saved");
    expect(result.current.draft.content).toBe("Wooden spoon and a scarf");
  });

  it("keeps mine as a copy in the same folder and reloads the original", async () => {
    vi.mocked(webNotesClient.createNote).mockResolvedValue({ id: "copy-1" } as never);
    vi.mocked(webNotesClient.updateNote).mockRejectedValue(
      new ApiError(409, "VERSION_CONFLICT", "conflict"),
    );
    const { result } = await openEditor();
    act(() => result.current.setContent("local edit"));
    await settle(AUTOSAVE_WAIT);
    vi.mocked(webNotesClient.getNote).mockResolvedValue(noteOf({ version: 4 }) as never);
    let copyId: string | null = null;
    await act(async () => {
      copyId = await result.current.keepMineAsCopy("Copy of Gift ideas");
    });
    await settle();
    expect(copyId).toBe("copy-1");
    expect(webNotesClient.createNote).toHaveBeenCalledWith(
      {
        scope: "personal",
        folderId: "folder-7",
        title: "Copy of Gift ideas",
        content: "local edit",
      },
      undefined,
    );
    expect(result.current.saveStatus).toBe("saved");
  });

  it("keeps the draft on a failed save and retries when flushed again", async () => {
    vi.mocked(webNotesClient.updateNote)
      .mockRejectedValueOnce(new ApiError(500, "INTERNAL", "boom"))
      .mockResolvedValueOnce(noteOf({ version: 4, content: "Wooden spoon!" }) as never);
    const { result } = await openEditor();
    act(() => result.current.setContent("Wooden spoon!"));
    await settle(AUTOSAVE_WAIT);
    expect(result.current.saveStatus).toBe("failed");
    expect(result.current.draft.content).toBe("Wooden spoon!");
    act(() => result.current.flush());
    await settle();
    expect(result.current.saveStatus).toBe("saved");
    expect(webNotesClient.updateNote).toHaveBeenCalledTimes(2);
  });

  it("never saves a note shared for viewing", async () => {
    const { result } = await openEditor(noteOf({ access: "view" }));
    expect(result.current.readOnly).toBe(true);
    act(() => result.current.setContent("typed"));
    act(() => result.current.flush());
    await settle(AUTOSAVE_WAIT);
    expect(webNotesClient.updateNote).not.toHaveBeenCalled();
  });

  it("flushes pending edits when the editor unmounts", async () => {
    vi.mocked(webNotesClient.updateNote).mockResolvedValue(noteOf({ version: 4 }) as never);
    const { result, unmount } = await openEditor();
    act(() => result.current.setContent("leaving now"));
    unmount();
    await settle();
    expect(webNotesClient.updateNote).toHaveBeenCalledWith(
      "note-1",
      { expectedVersion: 3, content: "leaving now" },
      undefined,
    );
  });
  it("keeps typing during an in-flight save and sends the newest text once the save returns", async () => {
    let resolveFirst: (value: unknown) => void = () => undefined;
    vi.mocked(webNotesClient.updateNote)
      .mockImplementationOnce(() => new Promise((resolve) => (resolveFirst = resolve)) as never)
      .mockResolvedValueOnce(noteOf({ version: 5 }) as never);
    const { result } = await openEditor();
    act(() => result.current.setContent("first"));
    await settle(AUTOSAVE_WAIT);
    act(() => result.current.setContent("second"));
    act(() => result.current.setContent("third"));
    await act(async () => {
      resolveFirst(noteOf({ version: 4, content: "first" }));
    });
    await settle();
    expect(webNotesClient.updateNote).toHaveBeenCalledTimes(2);
    expect(webNotesClient.updateNote).toHaveBeenLastCalledWith(
      "note-1",
      { expectedVersion: 4, content: "third" },
      undefined,
    );
    expect(result.current.saveStatus).toBe("saved");
  });
});
