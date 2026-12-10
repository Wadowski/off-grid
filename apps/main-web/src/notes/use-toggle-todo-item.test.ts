// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { ApiError } from "@offgrid/api-client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useToast } from "../toasts/use-toast.js";
import { notifyNotesChanged } from "./notify-notes-changed.js";
import { toggleTodoItem } from "./toggle-todo-item.js";
import { useToggleTodoItem } from "./use-toggle-todo-item.js";
import type { NoteListItem } from "./types.js";

vi.mock("./toggle-todo-item.js", () => ({ toggleTodoItem: vi.fn() }));
vi.mock("./notify-notes-changed.js", () => ({ notifyNotesChanged: vi.fn() }));
vi.mock("../toasts/use-toast.js", () => ({ useToast: vi.fn() }));

const showToast = vi.fn();
const item = { id: "note-1", version: 3 } as unknown as NoteListItem;

describe("useToggleTodoItem", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useToast).mockReturnValue({ showToast, dismissToast: vi.fn() });
  });

  it("ticks the item, notifies the change and reports ticked", async () => {
    vi.mocked(toggleTodoItem).mockResolvedValue({} as never);
    const { result } = renderHook(() => useToggleTodoItem());

    let outcome: string | undefined;
    await act(async () => {
      outcome = await result.current.tick(item, 0);
    });

    expect(outcome).toBe("ticked");
    expect(toggleTodoItem).toHaveBeenCalledWith(item, 0);
    expect(notifyNotesChanged).toHaveBeenCalledOnce();
    expect(showToast).not.toHaveBeenCalled();
  });

  it("reloads and tells the person the note changed on a stale version", async () => {
    vi.mocked(toggleTodoItem).mockRejectedValue(
      new ApiError(409, "VERSION_CONFLICT", "The note was changed in the meantime."),
    );
    const { result } = renderHook(() => useToggleTodoItem());

    let outcome: string | undefined;
    await act(async () => {
      outcome = await result.current.tick(item, 0);
    });

    expect(outcome).toBe("conflict");
    expect(notifyNotesChanged).toHaveBeenCalledOnce();
    expect(showToast).toHaveBeenCalledWith({ tone: "info", textId: "notes.todo.noteChanged" });
  });

  it("shows an error and leaves the item unticked when the tick fails", async () => {
    vi.mocked(toggleTodoItem).mockRejectedValue(new Error("network"));
    const { result } = renderHook(() => useToggleTodoItem());

    let outcome: string | undefined;
    await act(async () => {
      outcome = await result.current.tick(item, 0);
    });

    expect(outcome).toBe("failed");
    expect(notifyNotesChanged).not.toHaveBeenCalled();
    expect(showToast).toHaveBeenCalledWith({ tone: "error", textId: "notes.todo.tickFailed" });
    expect(result.current.isPending(item, 0)).toBe(false);
  });
});
