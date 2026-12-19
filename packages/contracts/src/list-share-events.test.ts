// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { eventDefinitions } from "./event-definitions.js";
import { listShareAddedV1 } from "./list-share-added-v1.js";
import { listShareRemovedV1 } from "./list-share-removed-v1.js";

const ID = "018f3c2e-7b1a-7c3d-9e4f-0a1b2c3d4e5f";
const OTHER_ID = "018f3c2e-7b1a-7c3d-9e4f-0a1b2c3d4e60";

const addedPayload = {
  listId: ID,
  ownerUserId: ID,
  ownerFamilyId: null,
  sharedWithUserId: OTHER_ID,
  sharedByUserId: ID,
  accessType: "view",
};

const removedPayload = {
  listId: ID,
  ownerUserId: ID,
  ownerFamilyId: null,
  sharedWithUserId: OTHER_ID,
  removedByUserId: ID,
  reason: "removed",
};

describe("list share event names", () => {
  it("registers both share events", () => {
    const names = eventDefinitions.map((definition) => definition.name);

    expect(names).toEqual(expect.arrayContaining(["list-share-added-v1", "list-share-removed-v1"]));
  });
});

describe("list-share-added-v1 payload", () => {
  it("accepts a view and an edit share", () => {
    expect(listShareAddedV1.schema.safeParse(addedPayload).success).toBe(true);
    expect(listShareAddedV1.schema.safeParse({ ...addedPayload, accessType: "edit" }).success).toBe(
      true,
    );
  });

  it("rejects a level that is not grantable, a title and two owners", () => {
    expect(
      listShareAddedV1.schema.safeParse({ ...addedPayload, accessType: "manage" }).success,
    ).toBe(false);
    expect(listShareAddedV1.schema.safeParse({ ...addedPayload, title: "Groceries" }).success).toBe(
      false,
    );
    expect(listShareAddedV1.schema.safeParse({ ...addedPayload, ownerFamilyId: ID }).success).toBe(
      false,
    );
  });
});

describe("list-share-removed-v1 payload", () => {
  it("accepts a removal by a person and a removal because the sharer left", () => {
    expect(listShareRemovedV1.schema.safeParse(removedPayload).success).toBe(true);
    expect(
      listShareRemovedV1.schema.safeParse({
        ...removedPayload,
        removedByUserId: null,
        reason: "sharer-left",
      }).success,
    ).toBe(true);
  });

  it("allows no remover only when the sharer left", () => {
    expect(
      listShareRemovedV1.schema.safeParse({ ...removedPayload, removedByUserId: null }).success,
    ).toBe(false);
    expect(
      listShareRemovedV1.schema.safeParse({ ...removedPayload, reason: "sharer-left" }).success,
    ).toBe(false);
  });
});
