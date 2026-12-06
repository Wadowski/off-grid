// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { createNoteRequestSchema } from "./create-note-request-schema.js";
import { moveNoteResultSchema } from "./move-note-result-schema.js";
import { moveNoteRequestSchema } from "./move-note-request-schema.js";
import { noteTodoParamsSchema } from "./note-todo-params-schema.js";
import { noteVersionConflictSchema } from "./note-version-conflict-schema.js";
import { toggleNoteTodoRequestSchema } from "./toggle-note-todo-request-schema.js";
import { updateNoteRequestSchema } from "./update-note-request-schema.js";

const ID = "018f3c2e-7b1a-7c3d-9e4f-0a1b2c3d4e5f";

describe("createNoteRequestSchema", () => {
  it("requires scope and defaults the rest", () => {
    expect(createNoteRequestSchema.safeParse({}).success).toBe(false);
    expect(createNoteRequestSchema.parse({ scope: "personal" })).toEqual({
      scope: "personal",
      folderId: null,
      title: "",
      content: "",
      color: null,
    });
  });

  it("rejects pinned and archived", () => {
    expect(createNoteRequestSchema.safeParse({ scope: "family", pinned: true }).success).toBe(
      false,
    );
  });
});

describe("updateNoteRequestSchema", () => {
  it("requires expectedVersion and at least one field", () => {
    expect(updateNoteRequestSchema.safeParse({ title: "x" }).success).toBe(false);
    expect(updateNoteRequestSchema.safeParse({ expectedVersion: 1 }).success).toBe(false);
    expect(updateNoteRequestSchema.safeParse({ expectedVersion: 1, color: null }).success).toBe(
      true,
    );
  });

  it("rejects pinned and archived and unknown keys", () => {
    expect(
      updateNoteRequestSchema.safeParse({ expectedVersion: 1, pinned: true }).success,
    ).toBe(false);
    expect(
      updateNoteRequestSchema.safeParse({ expectedVersion: 1, archived: true }).success,
    ).toBe(false);
    expect(updateNoteRequestSchema.safeParse({ expectedVersion: 1, owner: ID }).success).toBe(
      false,
    );
  });
});

describe("moveNoteRequestSchema", () => {
  it("accepts a null folder and an optional scope", () => {
    expect(moveNoteRequestSchema.safeParse({ folderId: null }).success).toBe(true);
    expect(moveNoteRequestSchema.safeParse({ scope: "family", folderId: null }).success).toBe(true);
    expect(moveNoteRequestSchema.safeParse({ scope: "family" }).success).toBe(false);
  });
});

describe("moveNoteResultSchema", () => {
  it("requires the crossOwnerNotice flag", () => {
    expect(moveNoteResultSchema.shape.crossOwnerNotice.safeParse(true).success).toBe(true);
    expect(moveNoteResultSchema.shape.crossOwnerNotice.safeParse(undefined).success).toBe(false);
  });
});

describe("toggleNoteTodoRequestSchema", () => {
  it("needs checked and expectedVersion", () => {
    expect(toggleNoteTodoRequestSchema.safeParse({ checked: true, expectedVersion: 3 }).success).toBe(
      true,
    );
    expect(toggleNoteTodoRequestSchema.safeParse({ checked: true }).success).toBe(false);
    expect(toggleNoteTodoRequestSchema.safeParse({ expectedVersion: 3 }).success).toBe(false);
  });
});

describe("noteTodoParamsSchema", () => {
  it("coerces the index and rejects a negative or fractional one", () => {
    expect(noteTodoParamsSchema.parse({ id: ID, index: "2" }).index).toBe(2);
    expect(noteTodoParamsSchema.safeParse({ id: ID, index: "-1" }).success).toBe(false);
    expect(noteTodoParamsSchema.safeParse({ id: ID, index: "1.5" }).success).toBe(false);
  });
});

describe("noteVersionConflictSchema", () => {
  it("carries the code, a message and the current version only", () => {
    const conflict = {
      code: "VERSION_CONFLICT",
      message: "The note was changed by someone else.",
      currentVersion: 4,
    };
    expect(noteVersionConflictSchema.safeParse(conflict).success).toBe(true);
    expect(
      noteVersionConflictSchema.safeParse({ ...conflict, content: "secret" }).success,
    ).toBe(false);
    expect(noteVersionConflictSchema.safeParse({ ...conflict, title: "x" }).success).toBe(false);
  });
});
