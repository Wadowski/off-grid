// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { NoteRecord } from "../../types.js";
import { toNoteRemovedPayload } from "./to-note-removed-payload.js";

describe("toNoteRemovedPayload", () => {
  const trashedNote = {
    id: "7f3c2a1e-4b5d-4c6e-8f9a-0b1c2d3e4f50",
    ownerUserId: "3a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d",
    ownerFamilyId: null,
    title: "Private title",
    version: 4,
  } as NoteRecord;

  it("publishes the owner and the version one above the stored version, without the title", () => {
    expect(toNoteRemovedPayload(trashedNote)).toEqual({
      noteId: trashedNote.id,
      ownerUserId: trashedNote.ownerUserId,
      ownerFamilyId: null,
      version: 5,
    });
  });
});
