// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { listMentionAddedPayloadSchema } from "./list-mention-added-payload-schema.js";
import { listMentionSchema } from "./list-mention-schema.js";

const LIST_ID = "11111111-1111-4111-8111-111111111111";
const ITEM_ID = "44444444-4444-4444-8444-444444444444";
const AUTHOR_ID = "22222222-2222-4222-8222-222222222222";
const MENTIONED_ID = "33333333-3333-4333-8333-333333333333";

const titlePayload = {
  listId: LIST_ID,
  itemId: null,
  mentionedUserId: MENTIONED_ID,
  mentionedByUserId: AUTHOR_ID,
  mentionedByDisplayName: "Anna",
};

describe("listMentionAddedPayloadSchema", () => {
  it("accepts a title mention, where the item id is null", () => {
    expect(listMentionAddedPayloadSchema.parse(titlePayload)).toEqual(titlePayload);
  });

  it("accepts an item mention", () => {
    const payload = { ...titlePayload, itemId: ITEM_ID };
    expect(listMentionAddedPayloadSchema.parse(payload)).toEqual(payload);
  });

  it("rejects a list title or item text, which the event never carries", () => {
    expect(
      listMentionAddedPayloadSchema.safeParse({ ...titlePayload, text: "Buy coffee" }).success,
    ).toBe(false);
    expect(
      listMentionAddedPayloadSchema.safeParse({ ...titlePayload, title: "Groceries" }).success,
    ).toBe(false);
  });

  it("rejects an empty author display name", () => {
    expect(
      listMentionAddedPayloadSchema.safeParse({ ...titlePayload, mentionedByDisplayName: "" })
        .success,
    ).toBe(false);
  });
});

describe("listMentionSchema", () => {
  it("accepts a user id and a display name only", () => {
    expect(listMentionSchema.parse({ userId: MENTIONED_ID, displayName: "Ben" })).toEqual({
      userId: MENTIONED_ID,
      displayName: "Ben",
    });
  });

  it("rejects an email field", () => {
    expect(
      listMentionSchema.safeParse({
        userId: MENTIONED_ID,
        displayName: "Ben",
        email: "ben@example.com",
      }).success,
    ).toBe(false);
  });
});
