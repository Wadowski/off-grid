// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { listItemStatusOptionsByType } from "./list-item-statuses.js";

const SEED_PATH = fileURLToPath(
  new URL("../../db/prisma/migrations/20261222000200_lists_items/migration.sql", import.meta.url),
);

const readSeedRows = (): { listType: string; status: string; isDone: boolean }[] => {
  const seedSection = readFileSync(SEED_PATH, "utf8").split("INSERT INTO lists.item_status")[1];
  const valuesSection = seedSection.split(";")[0];
  return [...valuesSection.matchAll(/\('(\w+)', '(\w+)', (true|false), \d+\)/g)].map((match) => ({
    listType: match[1],
    status: match[2],
    isDone: match[3] === "true",
  }));
};

describe("listItemStatusOptionsByType", () => {
  it("lists exactly the statuses of the server status table", () => {
    const constantRows = Object.entries(listItemStatusOptionsByType).flatMap(
      ([listType, options]) =>
        options.map((option) => ({ listType, status: option.status, isDone: option.isDone })),
    );

    expect(constantRows.sort(byKey)).toEqual(readSeedRows().sort(byKey));
  });
});

const byKey = (a: { listType: string; status: string }, b: { listType: string; status: string }) =>
  `${a.listType}:${a.status}`.localeCompare(`${b.listType}:${b.status}`);
