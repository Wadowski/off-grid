// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  NOTE_COLORS,
  NOTE_CONTENT_MAX_LENGTH,
  NOTE_TAG_MAX_LENGTH,
  NOTE_TITLE_MAX_LENGTH,
} from "@offgrid/contracts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startNotesTestDatabase } from "../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../test/types.js";

describe("note column limits against the contracts", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  const checkDefinition = async (constraintName: string) => {
    const { rows } = await db.admin.query<{ definition: string }>(
      `SELECT pg_get_constraintdef(c.oid) AS definition
         FROM pg_constraint c JOIN pg_namespace n ON n.oid = c.connamespace
        WHERE n.nspname = 'notes' AND c.conname = $1`,
      [constraintName],
    );
    return rows[0]?.definition ?? "";
  };

  it("allows exactly the colors of the contract", async () => {
    const definition = await checkDefinition("note_color_check");
    const colorsInSql = [...definition.matchAll(/'([a-z]+)'::text/g)].map((match) => match[1]);

    expect(colorsInSql.sort()).toEqual([...NOTE_COLORS].sort());
  });

  it("uses the title and content limits of the contract", async () => {
    expect(await checkDefinition("note_title_check")).toContain(`<= ${NOTE_TITLE_MAX_LENGTH}`);
    expect(await checkDefinition("note_content_check")).toContain(`<= ${NOTE_CONTENT_MAX_LENGTH}`);
  });

  it("uses the tag length limit of the contract", async () => {
    expect(await checkDefinition("note_tag_tag_check")).toContain(`{1,${NOTE_TAG_MAX_LENGTH}}`);
  });
});
