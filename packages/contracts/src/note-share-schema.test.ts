// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { createNoteShareRequestSchema } from "./create-note-share-request-schema.js";
import { noteShareListSchema } from "./note-share-list-schema.js";
import { noteShareTargetListQuerySchema } from "./note-share-target-list-query-schema.js";
import { noteShareTargetListSchema } from "./note-share-target-list-schema.js";
import { noteShareSchema } from "./note-share-schema.js";
import { sharedNotesGroupListSchema } from "./shared-notes-group-list-schema.js";
import { updateNoteShareRequestSchema } from "./update-note-share-request-schema.js";

const ID = "018f3c2e-7b1a-7c3d-9e4f-0a1b2c3d4e5f";
const OTHER_ID = "018f3c2e-7b1a-7c3d-9e4f-0a1b2c3d4e60";
const TIMESTAMP = "2026-01-02T03:04:05.000Z";

const sharePayload = {
  noteId: ID,
  sharedWithUserId: OTHER_ID,
  sharedWithDisplayName: "Anna",
  accessType: "view",
  sharedByUserId: ID,
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
};

describe("note share requests", () => {
  it("accepts view and edit and never manage", () => {
    expect(
      createNoteShareRequestSchema.safeParse({ sharedWithUserId: OTHER_ID, accessType: "edit" })
        .success,
    ).toBe(true);
    expect(
      createNoteShareRequestSchema.safeParse({ sharedWithUserId: OTHER_ID, accessType: "manage" })
        .success,
    ).toBe(false);
    expect(updateNoteShareRequestSchema.safeParse({ accessType: "manage" }).success).toBe(false);
  });

  it("rejects a target that is not a uuid and any extra key", () => {
    expect(
      createNoteShareRequestSchema.safeParse({ sharedWithUserId: "anna", accessType: "view" })
        .success,
    ).toBe(false);
    expect(
      createNoteShareRequestSchema.safeParse({
        sharedWithUserId: OTHER_ID,
        accessType: "view",
        note: ID,
      }).success,
    ).toBe(false);
  });
});

describe("noteShareSchema", () => {
  it("parses a share and rejects manage", () => {
    expect(noteShareSchema.safeParse(sharePayload).success).toBe(true);
    expect(noteShareSchema.safeParse({ ...sharePayload, accessType: "manage" }).success).toBe(
      false,
    );
  });

  it("wraps shares in a list", () => {
    expect(noteShareListSchema.safeParse({ shares: [sharePayload] }).success).toBe(true);
  });
});

describe("shared with me groups", () => {
  it("groups shared notes by the person who shared them", () => {
    const group = {
      sharedByUserId: ID,
      sharedByDisplayName: "Ben",
      notes: [
        {
          id: OTHER_ID,
          title: "Plan",
          excerpt: "Milk",
          color: null,
          accessType: "edit",
          updatedAt: TIMESTAMP,
        },
      ],
    };
    expect(sharedNotesGroupListSchema.safeParse({ groups: [group] }).success).toBe(true);
    expect(
      sharedNotesGroupListSchema.safeParse({
        groups: [{ ...group, notes: [{ ...group.notes[0], content: "secret" }] }],
      }).success,
    ).toBe(false);
  });
});

describe("share target picker", () => {
  it("trims the query and bounds the limit", () => {
    expect(noteShareTargetListQuerySchema.parse({ query: "  an " }).query).toBe("an");
    expect(noteShareTargetListQuerySchema.parse({}).limit).toBe(20);
    expect(noteShareTargetListQuerySchema.safeParse({ limit: "101" }).success).toBe(false);
    expect(noteShareTargetListQuerySchema.safeParse({ query: "q".repeat(101) }).success).toBe(
      false,
    );
  });

  it("lists users with names and a cursor", () => {
    expect(
      noteShareTargetListSchema.safeParse({
        users: [{ userId: OTHER_ID, displayName: "Anna" }],
        nextCursor: null,
      }).success,
    ).toBe(true);
    expect(
      noteShareTargetListSchema.safeParse({
        users: [{ userId: OTHER_ID, displayName: "Anna", email: "a@example.test" }],
        nextCursor: null,
      }).success,
    ).toBe(false);
  });
});
