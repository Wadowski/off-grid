// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { noteMentionAddedPayloadSchema } from "./note-mention-added-payload-schema.js";
import { noteMentionableListSchema } from "./note-mentionable-list-schema.js";

const NOTE_ID = "11111111-1111-4111-8111-111111111111";
const AUTHOR_ID = "22222222-2222-4222-8222-222222222222";
const MENTIONED_ID = "33333333-3333-4333-8333-333333333333";

const payload = {
  noteId: NOTE_ID,
  mentionedUserId: MENTIONED_ID,
  mentionedByUserId: AUTHOR_ID,
  mentionedByDisplayName: "Anna",
};

describe("noteMentionAddedPayloadSchema", () => {
  it("accepts the ids and the author display name", () => {
    expect(noteMentionAddedPayloadSchema.parse(payload)).toEqual(payload);
  });

  it("rejects a note title or content, which the event never carries", () => {
    expect(
      noteMentionAddedPayloadSchema.safeParse({ ...payload, title: "Groceries" }).success,
    ).toBe(false);
  });

  it("rejects an empty display name", () => {
    expect(
      noteMentionAddedPayloadSchema.safeParse({ ...payload, mentionedByDisplayName: "" }).success,
    ).toBe(false);
  });
});

describe("noteMentionableListSchema", () => {
  it("accepts users with a userId and a displayName only", () => {
    expect(
      noteMentionableListSchema.parse({
        users: [{ userId: MENTIONED_ID, displayName: "Ben" }],
      }),
    ).toEqual({ users: [{ userId: MENTIONED_ID, displayName: "Ben" }] });
  });

  it("rejects an email field", () => {
    expect(
      noteMentionableListSchema.safeParse({
        users: [{ userId: MENTIONED_ID, displayName: "Ben", email: "ben@example.com" }],
      }).success,
    ).toBe(false);
  });
});
