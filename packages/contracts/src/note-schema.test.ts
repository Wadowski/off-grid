// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { noteListItemSchema } from "./note-list-item-schema.js";
import { noteSchema } from "./note-schema.js";

const ID = "018f3c2e-7b1a-7c3d-9e4f-0a1b2c3d4e5f";
const OTHER_ID = "018f3c2e-7b1a-7c3d-9e4f-0a1b2c3d4e60";
const TIMESTAMP = "2026-01-02T03:04:05.000Z";

const cardPayload = {
  id: ID,
  ownerUserId: ID,
  ownerFamilyId: null,
  folderId: null,
  title: "Groceries",
  color: "teal",
  pinned: false,
  archived: false,
  deletedAt: null,
  version: 2,
  tags: ["shopping"],
  openTodoCount: 1,
  totalTodoCount: 2,
  access: "manage",
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
};

const notePayload = { ...cardPayload, content: "# Plan\n- milk #shopping" };

const listItemPayload = {
  ...cardPayload,
  excerpt: "Plan milk",
  shared: false,
  openTodoItems: [{ index: 0, text: "Milk" }],
};

describe("noteSchema", () => {
  it("parses a full note owned by a user", () => {
    expect(noteSchema.safeParse(notePayload).success).toBe(true);
  });

  it("rejects a note with both owners and a note with neither", () => {
    expect(noteSchema.safeParse({ ...notePayload, ownerFamilyId: OTHER_ID }).success).toBe(false);
    expect(noteSchema.safeParse({ ...notePayload, ownerUserId: null }).success).toBe(false);
  });

  it("rejects open to-dos above the total", () => {
    expect(
      noteSchema.safeParse({ ...notePayload, openTodoCount: 3, totalTodoCount: 2 }).success,
    ).toBe(false);
  });

  it("rejects a version below 1", () => {
    expect(noteSchema.safeParse({ ...notePayload, version: 0 }).success).toBe(false);
  });

  it("rejects unknown keys", () => {
    expect(noteSchema.safeParse({ ...notePayload, mentions: [] }).success).toBe(false);
  });
});

describe("noteListItemSchema", () => {
  it("parses a card with an excerpt and no content", () => {
    expect(noteListItemSchema.safeParse(listItemPayload).success).toBe(true);
  });

  it("rejects a card that carries full content", () => {
    expect(
      noteListItemSchema.safeParse({ ...listItemPayload, content: notePayload.content }).success,
    ).toBe(false);
  });

  it("rejects an excerpt longer than 200 characters", () => {
    expect(
      noteListItemSchema.safeParse({ ...listItemPayload, excerpt: "a".repeat(201) }).success,
    ).toBe(false);
  });

  it("parses a card without open to-do items", () => {
    expect(noteListItemSchema.safeParse({ ...listItemPayload, openTodoItems: [] }).success).toBe(
      true,
    );
  });

  it("rejects more than three open to-do items", () => {
    const items = [0, 1, 2, 3].map((index) => ({ index, text: "Milk" }));
    expect(noteListItemSchema.safeParse({ ...listItemPayload, openTodoItems: items }).success).toBe(
      false,
    );
  });

  it("rejects an open to-do item text longer than 200 characters", () => {
    expect(
      noteListItemSchema.safeParse({
        ...listItemPayload,
        openTodoItems: [{ index: 0, text: "a".repeat(201) }],
      }).success,
    ).toBe(false);
  });

  it("rejects a negative to-do index", () => {
    expect(
      noteListItemSchema.safeParse({
        ...listItemPayload,
        openTodoItems: [{ index: -1, text: "Milk" }],
      }).success,
    ).toBe(false);
  });

  it("rejects a card without the open to-do items", () => {
    expect(
      noteListItemSchema.safeParse({ ...listItemPayload, openTodoItems: undefined }).success,
    ).toBe(false);
  });
});
