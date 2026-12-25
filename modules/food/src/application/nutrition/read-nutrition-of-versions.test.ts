// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readNutritionOfVersions } from "./read-nutrition-of-versions.js";

const mocks = vi.hoisted(() => ({
  findCached: vi.fn(),
  compute: vi.fn(),
  runAsActor: vi.fn(),
}));

vi.mock("../../infrastructure/nutrition/find-cached-nutrition-of-versions.js", () => ({
  findCachedNutritionOfVersions: mocks.findCached,
}));
vi.mock("./compute-version-nutrition.js", () => ({ computeVersionNutrition: mocks.compute }));
vi.mock("../run-as-actor.js", () => ({ runAsActor: mocks.runAsActor }));

const db = {} as ModuleDatabase;

const read = (ids: readonly string[]) =>
  readNutritionOfVersions(db, "actor", ids, (mealVersionId) => ({ mealVersionId, servings: 2 }));

describe("readNutritionOfVersions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.findCached.mockResolvedValue(new Map([["cached", { from: "cache" }]]));
    mocks.compute.mockImplementation(async (_tx, id: string) => ({ from: id }));
    mocks.runAsActor.mockImplementation(async (_db, _actor, run) => run({}));
  });

  it("uses the cached nutrition without a transaction", async () => {
    const records = await read(["cached"]);

    expect(records[0]?.nutrition).toEqual({ from: "cache" });
    expect(mocks.runAsActor).not.toHaveBeenCalled();
  });

  it("computes each missing version in its own transaction", async () => {
    const records = await read(["first", "second"]);

    expect(records.map((record) => record.nutrition)).toEqual([
      { from: "first" },
      { from: "second" },
    ]);
    expect(mocks.runAsActor).toHaveBeenCalledTimes(2);
    expect(mocks.runAsActor).toHaveBeenCalledWith(db, "actor", expect.any(Function));
    expect(mocks.compute).toHaveBeenCalledWith({}, "first", 2);
  });

  it("computes a repeated version once", async () => {
    const records = await read(["first", "first"]);

    expect(records).toHaveLength(2);
    expect(mocks.findCached).toHaveBeenCalledWith(db, ["first"]);
    expect(mocks.compute).toHaveBeenCalledTimes(1);
  });
});
