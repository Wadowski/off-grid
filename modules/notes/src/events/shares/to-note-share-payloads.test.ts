// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteShareAddedPayloadSchema, noteShareRemovedPayloadSchema } from "@offgrid/contracts";
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { toNoteShareAddedPayload } from "./to-note-share-added-payload.js";
import { toNoteShareRemovedPayload } from "./to-note-share-removed-payload.js";

const owner = { ownerUserId: randomUUID(), ownerFamilyId: null };
const noteId = randomUUID();
const sharedWithUserId = randomUUID();

describe("note share event payloads", () => {
  it("builds an added payload that validates and carries no title or content", () => {
    const payload = toNoteShareAddedPayload({
      ...owner,
      noteId,
      sharedWithUserId,
      sharedWithDisplayName: "Ben",
      accessType: "edit",
      sharedByUserId: owner.ownerUserId,
      version: 2,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    expect(noteShareAddedPayloadSchema.parse(payload)).toEqual(payload);
    expect(Object.keys(payload).sort()).toEqual([
      "accessType",
      "noteId",
      "ownerFamilyId",
      "ownerUserId",
      "sharedByUserId",
      "sharedWithUserId",
    ]);
  });

  it("builds a removed payload that validates, with no remover for a sharer who left", () => {
    const payload = toNoteShareRemovedPayload({
      ...owner,
      noteId,
      sharedWithUserId,
      removedByUserId: null,
      reason: "sharer-left",
      sourceVersion: 2,
    });

    expect(noteShareRemovedPayloadSchema.parse(payload)).toEqual(payload);
  });
});
