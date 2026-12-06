// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { eventDefinitions } from "./event-definitions.js";
import { noteCreatedV1 } from "./note-created-v1.js";
import { noteRemovedV1 } from "./note-removed-v1.js";
import { noteShareAddedV1 } from "./note-share-added-v1.js";
import { noteShareRemovedV1 } from "./note-share-removed-v1.js";
import { noteUpdatedV1 } from "./note-updated-v1.js";

const ID = "018f3c2e-7b1a-7c3d-9e4f-0a1b2c3d4e5f";
const OTHER_ID = "018f3c2e-7b1a-7c3d-9e4f-0a1b2c3d4e60";
const FORBIDDEN_FIELDS = ["content", "tags", "excerpt", "color"];
const FORBIDDEN_SHARE_FIELDS = [...FORBIDDEN_FIELDS, "title"];

const notePayload = {
  noteId: ID,
  ownerUserId: ID,
  ownerFamilyId: null,
  folderId: null,
  title: "Groceries",
  version: 2,
};

const updatedPayload = { ...notePayload, pinned: false, archived: false, deletedAt: null };

const removedPayload = { noteId: ID, ownerUserId: null, ownerFamilyId: ID, version: 3 };

const sharePayload = {
  noteId: ID,
  ownerUserId: ID,
  ownerFamilyId: null,
  sharedWithUserId: OTHER_ID,
  sharedByUserId: ID,
  accessType: "view",
};

const removedSharePayload = {
  noteId: ID,
  ownerUserId: ID,
  ownerFamilyId: null,
  sharedWithUserId: OTHER_ID,
  removedByUserId: OTHER_ID,
  reason: "left",
};

const keysOf = (schema: { shape: Record<string, unknown> }): string[] =>
  Object.keys(schema.shape).sort();

describe("note event names", () => {
  it("registers the five note events", () => {
    const names = eventDefinitions.map((definition) => definition.name);

    expect(names).toEqual(
      expect.arrayContaining([
        "note-created-v1",
        "note-updated-v1",
        "note-removed-v1",
        "note-share-added-v1",
        "note-share-removed-v1",
      ]),
    );
  });
});

describe("note-created-v1 and note-updated-v1 payloads", () => {
  it("note-created-v1 carries the agreed fields", () => {
    expect(keysOf(noteCreatedV1.schema)).toEqual(
      ["folderId", "noteId", "ownerFamilyId", "ownerUserId", "title", "version"].sort(),
    );
  });

  it("note-updated-v1 adds pinned, archived and deletedAt", () => {
    expect(keysOf(noteUpdatedV1.schema)).toEqual(
      [
        "archived",
        "deletedAt",
        "folderId",
        "noteId",
        "ownerFamilyId",
        "ownerUserId",
        "pinned",
        "title",
        "version",
      ].sort(),
    );
  });

  it.each([
    ["note-created-v1", noteCreatedV1, notePayload],
    ["note-updated-v1", noteUpdatedV1, updatedPayload],
  ])("%s rejects content, tags, excerpt and color", (_name, definition, payload) => {
    for (const field of FORBIDDEN_FIELDS) {
      expect(definition.schema.safeParse({ ...payload, [field]: "x" }).success, field).toBe(false);
    }
  });

  it.each([
    ["note-created-v1", noteCreatedV1, notePayload],
    ["note-updated-v1", noteUpdatedV1, updatedPayload],
  ])("%s rejects no owner and two owners", (_name, definition, payload) => {
    expect(definition.schema.safeParse({ ...payload, ownerUserId: null }).success).toBe(false);
    expect(definition.schema.safeParse({ ...payload, ownerFamilyId: ID }).success).toBe(false);
  });

  it("note-updated-v1 accepts a trashed note", () => {
    expect(
      noteUpdatedV1.schema.safeParse({ ...updatedPayload, deletedAt: "2026-01-02T03:04:05.000Z" })
        .success,
    ).toBe(true);
  });
});

describe("note-removed-v1 payload", () => {
  it("carries exactly the ids, owner and version", () => {
    expect(keysOf(noteRemovedV1.schema)).toEqual(
      ["noteId", "ownerFamilyId", "ownerUserId", "version"].sort(),
    );
  });

  it("rejects the title and every content field", () => {
    for (const field of [...FORBIDDEN_FIELDS, "title"]) {
      expect(
        noteRemovedV1.schema.safeParse({ ...removedPayload, [field]: "x" }).success,
        field,
      ).toBe(false);
    }
  });

  it("accepts one owner and rejects two", () => {
    expect(noteRemovedV1.schema.safeParse(removedPayload).success).toBe(true);
    expect(noteRemovedV1.schema.safeParse({ ...removedPayload, ownerUserId: ID }).success).toBe(
      false,
    );
  });
});

describe("note-share-added-v1 payload", () => {
  it("carries the owner, the grantee, the sharer and the level and no title", () => {
    expect(keysOf(noteShareAddedV1.schema)).toEqual(
      [
        "accessType",
        "noteId",
        "ownerFamilyId",
        "ownerUserId",
        "sharedByUserId",
        "sharedWithUserId",
      ].sort(),
    );
    for (const field of FORBIDDEN_SHARE_FIELDS) {
      expect(
        noteShareAddedV1.schema.safeParse({ ...sharePayload, [field]: "x" }).success,
        field,
      ).toBe(false);
    }
  });

  it("rejects manage as a level and two owners", () => {
    expect(
      noteShareAddedV1.schema.safeParse({ ...sharePayload, accessType: "manage" }).success,
    ).toBe(false);
    expect(noteShareAddedV1.schema.safeParse({ ...sharePayload, ownerFamilyId: ID }).success).toBe(
      false,
    );
  });
});

describe("note-share-removed-v1 payload", () => {
  it("carries the removal reason and no title", () => {
    expect(keysOf(noteShareRemovedV1.schema)).toEqual(
      [
        "noteId",
        "ownerFamilyId",
        "ownerUserId",
        "reason",
        "removedByUserId",
        "sharedWithUserId",
      ].sort(),
    );
    for (const field of FORBIDDEN_SHARE_FIELDS) {
      expect(
        noteShareRemovedV1.schema.safeParse({ ...removedSharePayload, [field]: "x" }).success,
        field,
      ).toBe(false);
    }
  });

  it("allows a null remover only for sharer-left", () => {
    expect(
      noteShareRemovedV1.schema.safeParse({
        ...removedSharePayload,
        reason: "sharer-left",
        removedByUserId: null,
      }).success,
    ).toBe(true);
    expect(
      noteShareRemovedV1.schema.safeParse({ ...removedSharePayload, removedByUserId: null })
        .success,
    ).toBe(false);
    expect(
      noteShareRemovedV1.schema.safeParse({
        ...removedSharePayload,
        reason: "sharer-left",
      }).success,
    ).toBe(false);
  });

  it("accepts removed, left and sharer-left and rejects other reasons", () => {
    for (const reason of ["removed", "left"]) {
      expect(noteShareRemovedV1.schema.safeParse({ ...removedSharePayload, reason }).success).toBe(
        true,
      );
    }
    expect(
      noteShareRemovedV1.schema.safeParse({ ...removedSharePayload, reason: "expired" }).success,
    ).toBe(false);
  });
});

describe("note event envelope", () => {
  it("parses a note-share-added-v1 envelope with its sourceVersion", () => {
    const envelope = {
      id: OTHER_ID,
      type: "note-share-added-v1",
      version: 1,
      occurredAt: "2026-01-02T03:04:05.000Z",
      traceId: "trace-1",
      familyId: null,
      sourceVersion: 4,
      payload: sharePayload,
    };

    expect(noteShareAddedV1.envelope.safeParse(envelope).success).toBe(true);
    expect(noteShareAddedV1.envelope.safeParse({ ...envelope, sourceVersion: 0 }).success).toBe(
      false,
    );
  });
});
