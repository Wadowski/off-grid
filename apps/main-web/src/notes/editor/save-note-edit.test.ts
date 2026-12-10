// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { describe, expect, it, vi } from "vitest";
import { saveNoteEdit } from "./save-note-edit.js";

const request = { expectedVersion: 2, content: "text" };
const note = { id: "note-1", version: 3 } as never;

describe("saveNoteEdit", () => {
  it("returns the saved note from the response", async () => {
    const updateNote = vi.fn().mockResolvedValue(note);
    await expect(saveNoteEdit(updateNote, "note-1", undefined, request)).resolves.toEqual({
      kind: "saved",
      note,
    });
    expect(updateNote).toHaveBeenCalledWith("note-1", request, undefined);
  });

  it("classifies a version conflict response", async () => {
    const updateNote = vi.fn().mockRejectedValue(new ApiError(409, "VERSION_CONFLICT", "conflict"));
    await expect(saveNoteEdit(updateNote, "note-1", "family-1", request)).resolves.toEqual({
      kind: "conflict",
    });
  });

  it("classifies any other failure as failed", async () => {
    const updateNote = vi.fn().mockRejectedValue(new ApiError(500, "INTERNAL", "boom"));
    await expect(saveNoteEdit(updateNote, "note-1", undefined, request)).resolves.toEqual({
      kind: "failed",
    });
  });
});
