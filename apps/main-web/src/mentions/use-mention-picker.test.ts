// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { TextChangeResult } from "../text-editing/types.js";
import { useMentionPicker } from "./use-mention-picker.js";

const BEN = { userId: "ben", displayName: "Ben" };
const DORA = { userId: "dora", displayName: "Dora" };

const setupPicker = (initialContent: string, enabled = true) => {
  const textarea = document.createElement("textarea");
  const commitTextResult = vi.fn<(result: TextChangeResult) => void>();
  const refreshIfStale = vi.fn();
  const rendered = renderHook(
    ({ content }: { content: string }) =>
      useMentionPicker({
        enabled,
        content,
        mentionables: { status: "ready", people: [BEN, DORA], refreshIfStale },
        textareaRef: { current: textarea },
        commitTextResult,
      }),
    { initialProps: { content: initialContent } },
  );
  const typeText = (text: string) => {
    textarea.value = text;
    textarea.setSelectionRange(text.length, text.length);
    act(() => rendered.result.current.syncWithText(text));
  };
  return { ...rendered, textarea, commitTextResult, refreshIfStale, typeText };
};

describe("useMentionPicker", () => {
  it("opens with every person after an at sign and refreshes the people once", () => {
    const picker = setupPicker("");

    picker.typeText("@");

    expect(picker.result.current.view).toEqual({
      kind: "list",
      items: [
        { person: BEN, sharesName: false },
        { person: DORA, sharesName: false },
      ],
    });
    expect(picker.refreshIfStale).toHaveBeenCalledTimes(1);
  });

  it("filters the list as the query is typed", () => {
    const picker = setupPicker("");

    picker.typeText("@do");

    expect(picker.result.current.view).toEqual({
      kind: "list",
      items: [{ person: DORA, sharesName: false }],
    });
  });

  it("closes when the at sign is removed", () => {
    const picker = setupPicker("");
    picker.typeText("@");

    picker.typeText("");

    expect(picker.result.current.view).toEqual({ kind: "closed" });
  });

  it("picks the highlighted person and writes the name with a trailing space", () => {
    const picker = setupPicker("Pasta @");
    picker.typeText("Pasta @");

    act(() => picker.result.current.controls.pickHighlighted());

    expect(picker.commitTextResult).toHaveBeenCalledWith({
      content: "Pasta @Ben ",
      selection: { start: 11, end: 11 },
    });
    expect(picker.result.current.view).toEqual({ kind: "closed" });
  });

  it("wraps the highlight from the last person back to the first", () => {
    const picker = setupPicker("");
    picker.typeText("@");

    act(() => picker.result.current.controls.moveHighlight(-1));

    expect(picker.result.current.activeIndex).toBe(1);
    act(() => picker.result.current.controls.moveHighlight(1));
    expect(picker.result.current.activeIndex).toBe(0);
  });

  it("closes without changing the text when the picker is closed by the caller", () => {
    const picker = setupPicker("");
    picker.typeText("@");

    act(() => picker.result.current.controls.close());

    expect(picker.result.current.view).toEqual({ kind: "closed" });
    expect(picker.commitTextResult).not.toHaveBeenCalled();
  });

  it("stays closed when the picker is not enabled", () => {
    const picker = setupPicker("", false);

    picker.typeText("@");

    expect(picker.result.current.view).toEqual({ kind: "closed" });
  });

  it("points the combobox at the active option while the list is open", () => {
    const picker = setupPicker("");
    picker.typeText("@");

    expect(picker.result.current.combobox.expanded).toBe(true);
    expect(picker.result.current.combobox.activeOptionId).toBe(
      `${picker.result.current.combobox.listId}-option-0`,
    );
  });
});
