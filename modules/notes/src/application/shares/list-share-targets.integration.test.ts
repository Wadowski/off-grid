// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedUserDirectory } from "../../../test/seed-user-directory.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { listShareTargets } from "./list-share-targets.js";

describe("listShareTargets", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const annaId = randomUUID();
  const anna = { userId: annaId, familyId: null };

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await seedUserDirectory(db.admin, annaId, "Anna");
    for (const name of ["Ben", "Cara", "Dora", "Bianca"]) {
      await seedUserDirectory(db.admin, randomUUID(), name);
    }
  });

  const namesOf = (outcome: Awaited<ReturnType<typeof listShareTargets>>): string[] =>
    outcome.outcome === "found" ? outcome.value.users.map((user) => user.displayName) : [];

  it("lists everyone but the caller by name and pages with a cursor", async () => {
    const first = await listShareTargets(db.db, anna, { limit: 2 });
    const cursor = first.outcome === "found" ? first.value.nextCursor : null;

    expect(namesOf(first)).toEqual(["Bianca", "Ben"].sort());
    expect(cursor).not.toBeNull();
    const second = await listShareTargets(db.db, anna, { limit: 2, cursor: cursor ?? undefined });
    expect(namesOf(second)).toEqual(["Cara", "Dora"]);
    expect(second).toMatchObject({ value: { nextCursor: null } });
  });

  it("filters by a case-insensitive part of the name", async () => {
    expect(namesOf(await listShareTargets(db.db, anna, { limit: 20, query: "BEN" }))).toEqual([
      "Ben",
    ]);
  });

  it("exposes only the id and the name of a person", async () => {
    const outcome = await listShareTargets(db.db, anna, { limit: 1 });

    expect(outcome.outcome === "found" && Object.keys(outcome.value.users[0] ?? {})).toEqual([
      "userId",
      "displayName",
    ]);
  });

  it("refuses a cursor that is not a share target cursor", async () => {
    expect(await listShareTargets(db.db, anna, { limit: 20, cursor: "nonsense" })).toEqual({
      outcome: "invalid-cursor",
    });
  });
});
