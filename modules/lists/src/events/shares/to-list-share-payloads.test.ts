// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listShareAddedPayloadSchema, listShareRemovedPayloadSchema } from "@offgrid/contracts";
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { toListShareAddedPayload } from "./to-list-share-added-payload.js";
import { toListShareRemovedPayload } from "./to-list-share-removed-payload.js";

const owner = { ownerUserId: randomUUID(), ownerFamilyId: null };
const listId = randomUUID();
const sharedWithUserId = randomUUID();

describe("list share event payloads", () => {
  it("builds an added payload that validates and carries no title or name", () => {
    const payload = toListShareAddedPayload({
      ...owner,
      listId,
      sharedWithUserId,
      sharedWithDisplayName: "Ben",
      accessType: "edit",
      sharedByUserId: owner.ownerUserId,
      version: 2,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    expect(listShareAddedPayloadSchema.parse(payload)).toEqual(payload);
    expect(Object.keys(payload).sort()).toEqual([
      "accessType",
      "listId",
      "ownerFamilyId",
      "ownerUserId",
      "sharedByUserId",
      "sharedWithUserId",
    ]);
  });

  it("builds a removed payload that validates, with no remover for a sharer who left", () => {
    const payload = toListShareRemovedPayload({
      ...owner,
      listId,
      sharedWithUserId,
      removedByUserId: null,
      reason: "sharer-left",
      sourceVersion: 2,
    });

    expect(listShareRemovedPayloadSchema.parse(payload)).toEqual(payload);
  });
});
