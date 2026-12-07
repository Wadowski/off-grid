// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { eventDefinitions } from "./event-definitions.js";
import { noteFolderCreatedV1 } from "./note-folder-created-v1.js";
import { noteFolderRemovedV1 } from "./note-folder-removed-v1.js";
import { noteFolderUpdatedV1 } from "./note-folder-updated-v1.js";

const FOLDER_ID = "018f3c2e-7b1a-7c3d-9e4f-0a1b2c3d4e5f";
const PARENT_ID = "018f3c2e-7b1a-7c3d-9e4f-0a1b2c3d4e60";
const OWNER_ID = "018f3c2e-7b1a-7c3d-9e4f-0a1b2c3d4e70";
const FAMILY_ID = "018f3c2e-7b1a-7c3d-9e4f-0a1b2c3d4e71";

const createdPayload = {
  folderId: FOLDER_ID,
  ownerUserId: OWNER_ID,
  ownerFamilyId: null,
  parentFolderId: PARENT_ID,
  version: 1,
};

const updatedPayload = { ...createdPayload, deletedAt: "2026-01-02T03:04:05.000Z", version: 2 };

const removedPayload = {
  folderId: FOLDER_ID,
  ownerUserId: null,
  ownerFamilyId: FAMILY_ID,
  version: 3,
};

describe("note folder event names", () => {
  it("registers the three folder events", () => {
    const names = eventDefinitions.map((definition) => definition.name);

    expect(names).toEqual(
      expect.arrayContaining([
        "note-folder-created-v1",
        "note-folder-updated-v1",
        "note-folder-removed-v1",
      ]),
    );
  });
});

describe("note-folder-created-v1 payload", () => {
  it("accepts a root folder of a user and a folder under a parent", () => {
    expect(
      noteFolderCreatedV1.schema.safeParse({ ...createdPayload, parentFolderId: null }).success,
    ).toBe(true);
    expect(noteFolderCreatedV1.schema.safeParse(createdPayload).success).toBe(true);
  });

  it("rejects a name, a note id or any other field", () => {
    expect(noteFolderCreatedV1.schema.safeParse({ ...createdPayload, name: "Work" }).success).toBe(
      false,
    );
    expect(
      noteFolderCreatedV1.schema.safeParse({ ...createdPayload, noteId: FOLDER_ID }).success,
    ).toBe(false);
  });

  it("rejects no owner and two owners", () => {
    expect(
      noteFolderCreatedV1.schema.safeParse({ ...createdPayload, ownerUserId: null }).success,
    ).toBe(false);
    expect(
      noteFolderCreatedV1.schema.safeParse({ ...createdPayload, ownerFamilyId: FAMILY_ID }).success,
    ).toBe(false);
  });

  it("rejects a version below 1", () => {
    expect(noteFolderCreatedV1.schema.safeParse({ ...createdPayload, version: 0 }).success).toBe(
      false,
    );
  });
});

describe("note-folder-updated-v1 payload", () => {
  it("carries deletedAt, which may be null", () => {
    expect(noteFolderUpdatedV1.schema.safeParse(updatedPayload).success).toBe(true);
    expect(
      noteFolderUpdatedV1.schema.safeParse({ ...updatedPayload, deletedAt: null }).success,
    ).toBe(true);
  });

  it("rejects a payload without deletedAt", () => {
    expect(
      noteFolderUpdatedV1.schema.safeParse({ ...updatedPayload, deletedAt: undefined }).success,
    ).toBe(false);
  });

  it("rejects no owner and two owners", () => {
    expect(
      noteFolderUpdatedV1.schema.safeParse({ ...updatedPayload, ownerUserId: null }).success,
    ).toBe(false);
  });
});

describe("note-folder-removed-v1 payload", () => {
  it("carries exactly the folder id, owner and version", () => {
    expect(noteFolderRemovedV1.schema.safeParse(removedPayload).success).toBe(true);
    expect(
      noteFolderRemovedV1.schema.safeParse({ ...removedPayload, parentFolderId: PARENT_ID })
        .success,
    ).toBe(false);
    expect(
      noteFolderRemovedV1.schema.safeParse({ ...removedPayload, deletedAt: null }).success,
    ).toBe(false);
  });

  it("rejects no owner and two owners", () => {
    expect(
      noteFolderRemovedV1.schema.safeParse({ ...removedPayload, ownerFamilyId: null }).success,
    ).toBe(false);
  });
});
