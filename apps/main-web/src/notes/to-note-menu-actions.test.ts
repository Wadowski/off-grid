// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { SHARED_OWNER } from "./constants.js";
import { toNoteMenuActions } from "./to-note-menu-actions.js";
import type { NoteMenuNote } from "./types.js";

const activeNote: NoteMenuNote = {
  pinned: false,
  archived: false,
  todo: false,
  deletedAt: null,
  access: "manage",
};

const baseInput = { note: activeNote, owner: "personal", readOnly: false, includeTodo: true };

describe("toNoteMenuActions", () => {
  it("offers pin, archive, move, to-do and trash for an owned active note", () => {
    expect(toNoteMenuActions(baseInput)).toEqual(["pin", "archive", "move", "todo", "trash"]);
  });

  it("offers unpin and unarchive for a pinned and archived note", () => {
    const input = { ...baseInput, note: { ...activeNote, pinned: true, archived: true } };
    expect(toNoteMenuActions(input)).toEqual(["unpin", "unarchive", "move", "todo", "trash"]);
  });

  it("leaves out to-do on the card menu", () => {
    expect(toNoteMenuActions({ ...baseInput, includeTodo: false })).toEqual([
      "pin",
      "archive",
      "move",
      "trash",
    ]);
  });

  it("offers nothing for a read-only note", () => {
    expect(toNoteMenuActions({ ...baseInput, readOnly: true })).toEqual([]);
  });

  it("offers nothing for a trashed note", () => {
    const input = { ...baseInput, note: { ...activeNote, deletedAt: new Date(0) as never } };
    expect(toNoteMenuActions(input)).toEqual([]);
  });

  it("offers only to-do for a note shared with the person", () => {
    expect(toNoteMenuActions({ ...baseInput, owner: SHARED_OWNER })).toEqual(["todo"]);
    expect(toNoteMenuActions({ ...baseInput, owner: SHARED_OWNER, includeTodo: false })).toEqual(
      [],
    );
  });

  it("offers set a time after to-do for an owned note in the editor", () => {
    const input = { ...baseInput, includeSetTime: true };
    expect(toNoteMenuActions(input)).toEqual([
      "pin",
      "archive",
      "move",
      "todo",
      "set-time",
      "trash",
    ]);
  });

  it("leaves set a time off the list-row menus by default", () => {
    expect(toNoteMenuActions(baseInput)).not.toContain("set-time");
  });

  it("offers set a time for a note shared with edit access", () => {
    const input = { ...baseInput, owner: SHARED_OWNER, includeSetTime: true };
    expect(toNoteMenuActions(input)).toEqual(["todo", "set-time"]);
  });

  it("never offers set a time for a view-only or trashed note", () => {
    const withSetTime = { ...baseInput, includeSetTime: true };
    expect(toNoteMenuActions({ ...withSetTime, readOnly: true })).toEqual([]);
    expect(toNoteMenuActions({ ...withSetTime, owner: SHARED_OWNER, readOnly: true })).toEqual([]);
    const trashed = { ...withSetTime, note: { ...activeNote, deletedAt: new Date(0) as never } };
    expect(toNoteMenuActions(trashed)).toEqual([]);
  });
});
