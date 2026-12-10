// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { describe, expect, it, vi } from "vitest";
import { EMPTY_NOTE_EDITOR_DATA } from "../constants.js";
import { runNoteSave } from "./run-note-save.js";
import type { NoteEditorData, NoteEditorStore, NoteSaveDeps } from "../types.js";

const noteOf = (overrides: Record<string, unknown> = {}) =>
  ({
    id: "note-1",
    title: "Gift ideas",
    content: "Wooden spoon",
    version: 3,
    access: "edit",
    ...overrides,
  }) as never;

const dataWith = (overrides: Partial<NoteEditorData>): NoteEditorData => ({
  ...EMPTY_NOTE_EDITOR_DATA,
  loadStatus: "ready",
  note: noteOf(),
  saved: { title: "Gift ideas", content: "Wooden spoon", version: 3 },
  draft: { title: "Gift ideas", content: "Wooden spoon and a lamp" },
  ...overrides,
});

const depsWith = (data: NoteEditorData, updateNote: NoteSaveDeps["updateNote"]) => {
  const store: NoteEditorStore = {
    data: { current: data },
    timer: { current: null },
    setData: vi.fn(),
  };
  const notifyChanged = vi.fn();
  const deps: NoteSaveDeps = {
    store,
    noteId: "note-1",
    familyId: undefined,
    updateNote,
    notifyChanged,
  };
  return { deps, store, notifyChanged };
};

describe("runNoteSave", () => {
  it("sends nothing when there is no saved snapshot yet", async () => {
    const updateNote = vi.fn();
    const { deps } = depsWith(dataWith({ saved: null }), updateNote as never);
    await runNoteSave(deps);
    expect(updateNote).not.toHaveBeenCalled();
  });

  it("sends only the changed content with the saved version and records the new snapshot", async () => {
    const updateNote = vi
      .fn()
      .mockResolvedValue(noteOf({ version: 4, content: "Wooden spoon and a lamp" }));
    const { deps, store, notifyChanged } = depsWith(dataWith({}), updateNote as never);
    await runNoteSave(deps);
    expect(updateNote).toHaveBeenCalledWith(
      "note-1",
      { expectedVersion: 3, content: "Wooden spoon and a lamp" },
      undefined,
    );
    expect(store.data.current.saved).toEqual({
      title: "Gift ideas",
      content: "Wooden spoon and a lamp",
      version: 4,
    });
    expect(store.data.current.inFlight).toBe(false);
    expect(notifyChanged).toHaveBeenCalled();
  });

  it("marks a conflict on a version conflict response and stops", async () => {
    const updateNote = vi.fn().mockRejectedValue(new ApiError(409, "VERSION_CONFLICT", "conflict"));
    const { deps, store } = depsWith(dataWith({}), updateNote as never);
    await runNoteSave(deps);
    expect(store.data.current.conflict).toBe(true);
    expect(store.data.current.inFlight).toBe(false);
  });

  it("marks a failed save and keeps the draft", async () => {
    const updateNote = vi.fn().mockRejectedValue(new ApiError(500, "INTERNAL", "boom"));
    const { deps, store } = depsWith(dataWith({}), updateNote as never);
    await runNoteSave(deps);
    expect(store.data.current.failed).toBe(true);
    expect(store.data.current.draft.content).toBe("Wooden spoon and a lamp");
  });

  it("sends the edits that arrived during the save in a second request", async () => {
    const updateNote = vi
      .fn()
      .mockResolvedValueOnce(noteOf({ version: 4, content: "first" }))
      .mockResolvedValueOnce(noteOf({ version: 5, content: "second" }));
    const { deps, store } = depsWith(
      dataWith({ draft: { title: "Gift ideas", content: "first" } }),
      updateNote as never,
    );
    const running = runNoteSave(deps);
    store.data.current = {
      ...store.data.current,
      draft: { title: "Gift ideas", content: "second" },
    };
    await running;
    expect(updateNote).toHaveBeenLastCalledWith(
      "note-1",
      { expectedVersion: 4, content: "second" },
      undefined,
    );
  });
});
