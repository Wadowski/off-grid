// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { NoteItemActions } from "../../../note-item-actions/note-item-actions.js";
import { NoteEditorActions } from "./note-editor-actions.js";

vi.mock("../../../note-item-actions/note-item-actions.js", () => ({
  NoteItemActions: vi.fn(() => null),
}));

vi.mock("../../../todo-flag-control/todo-flag-control.js", () => ({
  TodoFlagControl: () => null,
}));

describe("NoteEditorActions", () => {
  it("lets the editor menu offer Set a time", () => {
    render(
      <NoteEditorActions
        note={{ id: "note-1", title: "Trip plan", todo: false, todoDueOn: null } as never}
        owner="personal"
        folder="all"
        onFlush={vi.fn()}
        onDone={vi.fn()}
      />,
    );

    expect(vi.mocked(NoteItemActions).mock.calls.at(-1)?.[0]).toMatchObject({
      includeTodo: true,
      includeSetTime: true,
    });
  });
});
