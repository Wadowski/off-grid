// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { runAsActorContext } from "./run-as-actor-context.js";
import type { ModuleDatabase } from "./types.js";

const userId = "5b2f6a8e-1c3d-4e5f-8a9b-0c1d2e3f4a5b";
const familyId = "7f9c24e8-3b1a-4d5e-9a6b-1c2d3e4f5a6b";

const harness = () => {
  const setting = vi.fn().mockResolvedValue(0);
  const db = {
    $transaction: (run: (tx: unknown) => Promise<unknown>) => run({ $executeRawUnsafe: setting }),
  } as unknown as ModuleDatabase;
  return { db, setting };
};

describe("runAsActorContext", () => {
  it("sets the user and the family before it runs, and returns the result", async () => {
    const { db, setting } = harness();

    const result = await runAsActorContext(
      db,
      { userId, familyId },
      async () => setting.mock.calls.length,
    );

    expect(result).toBe(2);
    expect(setting.mock.calls).toEqual([
      ["SELECT set_config('app.user_id', $1, true)", userId],
      ["SELECT set_config('app.family_id', $1, true)", familyId],
    ]);
  });

  it("sets only the user when there is no family", async () => {
    const { db, setting } = harness();

    await runAsActorContext(db, { userId, familyId: null }, async () => undefined);

    expect(setting.mock.calls).toEqual([["SELECT set_config('app.user_id', $1, true)", userId]]);
  });
});
