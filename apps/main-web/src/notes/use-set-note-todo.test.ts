// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearNoteTodo } from "./clear-note-todo.js";
import { notifyNotesChanged } from "./notify-notes-changed.js";
import { setNoteTodo } from "./set-note-todo.js";
import { useSetNoteTodo } from "./use-set-note-todo.js";

vi.mock("./set-note-todo.js", () => ({ setNoteTodo: vi.fn() }));
vi.mock("./clear-note-todo.js", () => ({ clearNoteTodo: vi.fn() }));
vi.mock("./notify-notes-changed.js", () => ({ notifyNotesChanged: vi.fn() }));

describe("useSetNoteTodo", () => {
  beforeEach(() => {
    vi.mocked(setNoteTodo).mockResolvedValue({} as never);
    vi.mocked(clearNoteTodo).mockResolvedValue({} as never);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("marks the note with its end date for the family and tells the lists", async () => {
    const { result } = renderHook(() => useSetNoteTodo());

    let saved = false;
    await act(async () => {
      saved = await result.current.set("note-1", "family-1", "2026-12-20");
    });

    expect(saved).toBe(true);
    expect(setNoteTodo).toHaveBeenCalledWith("note-1", "2026-12-20", "family-1");
    expect(notifyNotesChanged).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe("idle");
  });

  it("removes the flag through the clear call", async () => {
    const { result } = renderHook(() => useSetNoteTodo());

    await act(async () => {
      await result.current.clear("note-1", undefined);
    });

    expect(clearNoteTodo).toHaveBeenCalledWith("note-1", undefined);
    expect(setNoteTodo).not.toHaveBeenCalled();
  });

  it("keeps the failure and returns false, without telling the lists", async () => {
    vi.mocked(setNoteTodo).mockRejectedValueOnce(new Error("network"));
    const { result } = renderHook(() => useSetNoteTodo());

    let saved = true;
    await act(async () => {
      saved = await result.current.set("note-1", undefined, null);
    });

    expect(saved).toBe(false);
    expect(result.current.status).toBe("failed");
    expect(result.current.errorTextId).toBe("notes.todo.saveFailed");
    expect(notifyNotesChanged).not.toHaveBeenCalled();
  });
});
