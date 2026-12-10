// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { EMPTY_NOTE_EDITOR_DATA } from "../constants.js";
import { toNoteEditorView } from "./to-note-editor-view.js";

describe("toNoteEditorView", () => {
  it("reports dirty when the draft differs from the saved snapshot", () => {
    const view = toNoteEditorView({
      ...EMPTY_NOTE_EDITOR_DATA,
      saved: { title: "a", content: "a", version: 1 },
      draft: { title: "a", content: "ab" },
    });
    expect(view.saveStatus).toBe("dirty");
  });

  it("reports saved and editable for an edit share", () => {
    const view = toNoteEditorView({
      ...EMPTY_NOTE_EDITOR_DATA,
      note: { access: "edit" } as never,
      saved: { title: "a", content: "a", version: 1 },
      draft: { title: "a", content: "a" },
    });
    expect(view.saveStatus).toBe("saved");
    expect(view.readOnly).toBe(false);
  });

  it("reports read-only for a view share", () => {
    expect(
      toNoteEditorView({ ...EMPTY_NOTE_EDITOR_DATA, note: { access: "view" } as never }).readOnly,
    ).toBe(true);
  });

  it("allows ticking only when the draft is saved and no save is in flight", () => {
    const saved = { title: "a", content: "- [ ] a", version: 1 };
    expect(
      toNoteEditorView({
        ...EMPTY_NOTE_EDITOR_DATA,
        note: { access: "manage" } as never,
        saved,
        draft: { title: "a", content: "- [ ] a" },
      }).canToggleTodo,
    ).toBe(true);
    expect(
      toNoteEditorView({
        ...EMPTY_NOTE_EDITOR_DATA,
        note: { access: "manage" } as never,
        saved,
        draft: { title: "a", content: "- [ ] ab" },
      }).canToggleTodo,
    ).toBe(false);
  });
});
