// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { describe, expect, it, vi } from "vitest";
import { deleteTrashedNoteRow } from "./delete-trashed-note-row.js";

const txWithCount = (count: number) => {
  const deleteMany = vi.fn(() => Promise.resolve({ count }));
  const tx = { notesNote: { deleteMany } } as unknown as ModuleTransaction;
  return { tx, deleteMany };
};

describe("deleteTrashedNoteRow", () => {
  it("deletes any trashed note when no cutoff is given", async () => {
    const { tx, deleteMany } = txWithCount(1);

    const deleted = await deleteTrashedNoteRow(tx, "note-1");

    expect(deleted).toBe(true);
    expect(deleteMany).toHaveBeenCalledWith({
      where: { noteId: "note-1", deletedAt: { not: null } },
    });
  });

  it("requires the trash to be older than the cutoff when one is given", async () => {
    const { tx, deleteMany } = txWithCount(0);
    const cutoff = new Date("2026-11-08T00:00:00.000Z");

    const deleted = await deleteTrashedNoteRow(tx, "note-1", cutoff);

    expect(deleted).toBe(false);
    expect(deleteMany).toHaveBeenCalledWith({
      where: { noteId: "note-1", deletedAt: { lt: cutoff } },
    });
  });
});
