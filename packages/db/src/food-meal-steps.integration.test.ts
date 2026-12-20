// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";
import { assertOwnershipScopes, DATABASE_SCHEMAS } from "./index.js";

const stepTables = ["meal_version_step", "meal_version_image"];

describe("food meal steps and images migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  let app: Client;

  beforeAll(async () => {
    db = await startTestDatabase();
    app = await db.connectClient();
  }, 120_000);

  afterAll(async () => {
    await app?.end();
    await db?.stop();
  });

  const insertVersion = async (client: Client) => {
    const mealId = randomUUID();
    const versionId = randomUUID();
    await client.query("BEGIN");
    try {
      await client.query(
        `INSERT INTO food.meal (id, created_by, current_version_id, title_key)
         VALUES ($1, $2, $3, 'porridge')`,
        [mealId, randomUUID(), versionId],
      );
      await client.query(
        `INSERT INTO food.meal_version (id, meal_id, version_number, title, servings)
         VALUES ($1, $2, 1, 'Porridge', 2)`,
        [versionId, mealId],
      );
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
    return versionId;
  };

  const insertStep = (
    versionId: string,
    values: {
      sortOrder?: number;
      instruction?: string;
      durationMinutes?: number | null;
      leadTime?: number | null;
      label?: string | null;
    } = {},
  ) =>
    app.query(
      `INSERT INTO food.meal_version_step
         (meal_version_id, sort_order, instruction, duration_minutes, prep_lead_time_minutes, prep_label)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        versionId,
        values.sortOrder ?? 0,
        values.instruction ?? "Stir the oats",
        values.durationMinutes ?? null,
        values.leadTime ?? null,
        values.label ?? null,
      ],
    );

  const insertImage = (
    versionId: string,
    values: { sortOrder?: number; caption?: string | null } = {},
  ) =>
    app.query(
      `INSERT INTO food.meal_version_image (meal_version_id, sort_order, file_id, caption)
       VALUES ($1, $2, $3, $4)`,
      [versionId, values.sortOrder ?? 0, randomUUID(), values.caption ?? null],
    );

  it("keeps both tables in the declared shared scope", async () => {
    await expect(assertOwnershipScopes(db.admin, DATABASE_SCHEMAS)).resolves.toBeUndefined();
    const { rows } = await db.admin.query(
      `SELECT c.relname AS name, obj_description(c.oid, 'pg_class') AS comment
         FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'food' AND c.relname = ANY($1) ORDER BY c.relname`,
      [stepTables],
    );
    expect(rows).toHaveLength(stepTables.length);
    for (const row of rows) {
      expect(row.comment).toContain("shared");
    }
  });

  it("stores a step without a lead time and a step with one", async () => {
    const versionId = await insertVersion(app);

    await insertStep(versionId, { sortOrder: 0 });
    await insertStep(versionId, {
      sortOrder: 1,
      instruction: "Prepare the marinade",
      durationMinutes: 15,
      leadTime: 720,
      label: "Marinate salmon",
    });

    const { rows } = await app.query(
      `SELECT sort_order, prep_lead_time_minutes, prep_label
         FROM food.meal_version_step WHERE meal_version_id = $1 ORDER BY sort_order`,
      [versionId],
    );
    expect(rows).toEqual([
      { sort_order: 0, prep_lead_time_minutes: null, prep_label: null },
      { sort_order: 1, prep_lead_time_minutes: 720, prep_label: "Marinate salmon" },
    ]);
  });

  it.each([
    ["a lead time without a label", { leadTime: 60 }],
    ["a label without a lead time", { label: "Soak oats" }],
    ["a zero lead time", { leadTime: 0, label: "Soak oats" }],
    ["a lead time over 14 days", { leadTime: 20161, label: "Soak oats" }],
    ["an empty label", { leadTime: 60, label: "" }],
    ["an empty instruction", { instruction: "" }],
    ["an instruction over 2000 characters", { instruction: "x".repeat(2001) }],
    ["a negative duration", { durationMinutes: -1 }],
    ["a duration over 7 days", { durationMinutes: 10081 }],
    ["a negative sort order", { sortOrder: -1 }],
  ])("refuses a step with %s", async (_label, values) => {
    const versionId = await insertVersion(app);

    await expect(insertStep(versionId, values)).rejects.toThrow(/check constraint/);
  });

  it("refuses two steps at the same position", async () => {
    const versionId = await insertVersion(app);
    await insertStep(versionId);

    await expect(insertStep(versionId)).rejects.toThrow(/duplicate key/);
  });

  it("stores images with and without a caption", async () => {
    const versionId = await insertVersion(app);

    await insertImage(versionId, { sortOrder: 0 });
    await insertImage(versionId, { sortOrder: 1, caption: "Finished bowl" });

    const { rows } = await app.query(
      "SELECT caption FROM food.meal_version_image WHERE meal_version_id = $1 ORDER BY sort_order",
      [versionId],
    );
    expect(rows).toEqual([{ caption: null }, { caption: "Finished bowl" }]);
  });

  it.each([
    ["an empty caption", { caption: "" }],
    ["a caption over 200 characters", { caption: "x".repeat(201) }],
    ["a negative sort order", { sortOrder: -1 }],
  ])("refuses an image with %s", async (_label, values) => {
    const versionId = await insertVersion(app);

    await expect(insertImage(versionId, values)).rejects.toThrow(/check constraint/);
  });

  it("refuses a step or an image for an unknown version", async () => {
    await expect(insertStep(randomUUID())).rejects.toThrow(/foreign key/);
    await expect(insertImage(randomUUID())).rejects.toThrow(/foreign key/);
  });

  it.each(stepTables)("refuses the app role to update or delete rows of %s", async (table) => {
    const versionId = await insertVersion(app);
    await insertStep(versionId);
    await insertImage(versionId);

    await expect(app.query(`DELETE FROM food.${table}`)).rejects.toThrow(/permission denied/);
    await expect(app.query(`UPDATE food.${table} SET sort_order = sort_order + 1`)).rejects.toThrow(
      /permission denied/,
    );
  });
});
