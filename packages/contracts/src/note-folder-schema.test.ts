// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { createNoteFolderRequestSchema } from "./create-note-folder-request-schema.js";
import { moveNoteFolderRequestSchema } from "./move-note-folder-request-schema.js";
import { noteFolderSchema } from "./note-folder-schema.js";
import { renameNoteFolderRequestSchema } from "./rename-note-folder-request-schema.js";

const ID = "018f3c2e-7b1a-7c3d-9e4f-0a1b2c3d4e5f";
const OTHER_ID = "018f3c2e-7b1a-7c3d-9e4f-0a1b2c3d4e60";
const TIMESTAMP = "2026-01-02T03:04:05.000Z";

const folderPayload = {
  id: ID,
  ownerUserId: ID,
  ownerFamilyId: null,
  parentId: null,
  name: "Recipes",
  noteCount: 3,
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
  deletedAt: null,
};

describe("noteFolderSchema", () => {
  it("parses a folder with one owner", () => {
    expect(noteFolderSchema.safeParse(folderPayload).success).toBe(true);
    expect(
      noteFolderSchema.safeParse({ ...folderPayload, ownerUserId: null, ownerFamilyId: OTHER_ID })
        .success,
    ).toBe(true);
  });

  it("rejects no owner and two owners", () => {
    expect(noteFolderSchema.safeParse({ ...folderPayload, ownerUserId: null }).success).toBe(false);
    expect(noteFolderSchema.safeParse({ ...folderPayload, ownerFamilyId: OTHER_ID }).success).toBe(
      false,
    );
  });

  it("rejects a negative note count and a version field", () => {
    expect(noteFolderSchema.safeParse({ ...folderPayload, noteCount: -1 }).success).toBe(false);
    expect(noteFolderSchema.safeParse({ ...folderPayload, version: 1 }).success).toBe(false);
  });
});

describe("folder requests", () => {
  it("trims the name and limits it to 100 characters", () => {
    expect(renameNoteFolderRequestSchema.parse({ name: "  Work  " }).name).toBe("Work");
    expect(renameNoteFolderRequestSchema.safeParse({ name: "   " }).success).toBe(false);
    expect(renameNoteFolderRequestSchema.safeParse({ name: "a".repeat(101) }).success).toBe(false);
  });

  it("creates at the root by default and needs a scope", () => {
    expect(createNoteFolderRequestSchema.parse({ scope: "personal", name: "A" }).parentId).toBe(
      null,
    );
    expect(createNoteFolderRequestSchema.safeParse({ name: "A" }).success).toBe(false);
  });

  it("accepts a move body with a null parent and rejects unknown keys", () => {
    expect(moveNoteFolderRequestSchema.safeParse({ parentId: null }).success).toBe(true);
    expect(moveNoteFolderRequestSchema.safeParse({ parentId: null, name: "x" }).success).toBe(
      false,
    );
  });
});
