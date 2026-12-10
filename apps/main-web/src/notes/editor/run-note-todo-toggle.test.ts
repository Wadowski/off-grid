// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { describe, expect, it, vi } from "vitest";
import { EMPTY_NOTE_EDITOR_DATA } from "../constants.js";
import type { NoteEditorData, NoteEditorStore, NoteRecord, NoteTodoDeps } from "../types.js";
import { runNoteTodoToggle } from "./run-note-todo-toggle.js";

const CONTENT = "- [ ] Passport\n- [ ] Charger";
const TICKED = "- [x] Passport\n- [ ] Charger";

const noteWith = (overrides: Partial<NoteRecord>): NoteRecord =>
  ({
    id: "note-1",
    title: "Travel",
    content: CONTENT,
    version: 3,
    access: "manage",
    tags: [],
    ...overrides,
  }) as NoteRecord;

const readyData = (overrides: Partial<NoteEditorData> = {}): NoteEditorData => ({
  ...EMPTY_NOTE_EDITOR_DATA,
  loadStatus: "ready",
  note: noteWith({}),
  saved: { title: "Travel", content: CONTENT, version: 3 },
  draft: { title: "Travel", content: CONTENT },
  ...overrides,
});

const storeWith = (data: NoteEditorData): NoteEditorStore => ({
  data: { current: data },
  timer: { current: null },
  setData: vi.fn(),
});

const depsFor = (store: NoteEditorStore, overrides: Partial<NoteTodoDeps> = {}): NoteTodoDeps => ({
  store,
  noteId: "note-1",
  familyId: undefined,
  toggleNoteTodo: vi.fn(async () => noteWith({ content: TICKED, version: 4 })),
  notifyChanged: vi.fn(),
  save: vi.fn(async () => undefined),
  reloadAfterConflict: vi.fn(),
  ...overrides,
});

describe("runNoteTodoToggle", () => {
  it("ticks the item at once and sends the saved version with the new state", async () => {
    const store = storeWith(readyData());
    const deps = depsFor(store);

    const run = runNoteTodoToggle(deps, 0, true);

    expect(store.data.current.draft.content).toBe(TICKED);
    expect(store.data.current.inFlight).toBe(true);
    await run;
    expect(deps.toggleNoteTodo).toHaveBeenCalledWith(
      "note-1",
      0,
      { checked: true, expectedVersion: 3 },
      undefined,
    );
  });

  it("adopts the returned note as the saved snapshot and notifies the list", async () => {
    const store = storeWith(readyData());
    const deps = depsFor(store);

    await runNoteTodoToggle(deps, 0, true);

    expect(store.data.current.saved).toEqual({ title: "Travel", content: TICKED, version: 4 });
    expect(store.data.current.draft.content).toBe(TICKED);
    expect(store.data.current.note?.version).toBe(4);
    expect(store.data.current.inFlight).toBe(false);
    expect(deps.notifyChanged).toHaveBeenCalledTimes(1);
    expect(deps.save).not.toHaveBeenCalled();
  });

  it("rolls back and reloads with the conflict notice on a 409", async () => {
    const store = storeWith(readyData());
    const deps = depsFor(store, {
      toggleNoteTodo: vi.fn(async () => {
        throw new ApiError(409, "VERSION_CONFLICT", "changed", {});
      }),
    });

    await runNoteTodoToggle(deps, 0, true);

    expect(store.data.current.draft.content).toBe(CONTENT);
    expect(store.data.current.saved?.content).toBe(CONTENT);
    expect(deps.reloadAfterConflict).toHaveBeenCalledTimes(1);
    expect(deps.notifyChanged).not.toHaveBeenCalled();
  });

  it("rolls back and marks the save failed on any other error, without reloading", async () => {
    const store = storeWith(readyData());
    const deps = depsFor(store, {
      toggleNoteTodo: vi.fn(async () => {
        throw new ApiError(404, "NOT_FOUND", "gone");
      }),
    });

    await runNoteTodoToggle(deps, 0, true);

    expect(store.data.current.draft.content).toBe(CONTENT);
    expect(store.data.current.saved?.content).toBe(CONTENT);
    expect(store.data.current.failed).toBe(true);
    expect(store.data.current.inFlight).toBe(false);
    expect(deps.reloadAfterConflict).not.toHaveBeenCalled();
  });

  it("sends nothing for a view share", async () => {
    const store = storeWith(readyData({ note: noteWith({ access: "view" }) }));
    const deps = depsFor(store);

    await runNoteTodoToggle(deps, 0, true);

    expect(deps.toggleNoteTodo).not.toHaveBeenCalled();
  });

  it("sends nothing while the draft has unsaved edits", async () => {
    const store = storeWith(
      readyData({ draft: { title: "Travel", content: CONTENT + "\n- [ ] Socks" } }),
    );
    const deps = depsFor(store);

    await runNoteTodoToggle(deps, 0, true);

    expect(deps.toggleNoteTodo).not.toHaveBeenCalled();
  });

  it("sends nothing while another save is in flight", async () => {
    const store = storeWith(readyData({ inFlight: true }));
    const deps = depsFor(store);

    await runNoteTodoToggle(deps, 0, true);

    expect(deps.toggleNoteTodo).not.toHaveBeenCalled();
  });

  it("keeps text typed during the request and saves it afterwards", async () => {
    const store = storeWith(readyData());
    const deps = depsFor(store, {
      toggleNoteTodo: vi.fn(async () => {
        store.data.current = {
          ...store.data.current,
          draft: { title: "Travel", content: TICKED + "\n- [ ] Socks" },
        };
        return noteWith({ content: TICKED, version: 4 });
      }),
    });

    await runNoteTodoToggle(deps, 0, true);

    expect(store.data.current.draft.content).toBe(TICKED + "\n- [ ] Socks");
    expect(deps.save).toHaveBeenCalledTimes(1);
  });
});
