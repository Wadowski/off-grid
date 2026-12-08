// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import { describe, expect, it } from "vitest";
import { moduleUserNameSubscriptionsOf } from "./module-user-name-subscriptions-of.js";
import type { UserNameChange } from "./types.js";

const userId = "7f9c24e8-3b1a-4d5e-9a6b-1c2d3e4f5a6b";

const harness = (stored: number | null) => {
  const written: UserNameChange[] = [];
  const tx = { $executeRawUnsafe: async () => 0 } as unknown as ModuleTransaction;
  const db = {
    $transaction: (run: (tx: ModuleTransaction) => Promise<void>) => run(tx),
  } as unknown as ModuleDatabase;
  const subscriptions = moduleUserNameSubscriptionsOf("notes", "notes", db, {
    findSourceVersion: async () => stored,
    write: async (_tx, change) => {
      written.push(change);
    },
  });
  const deliver = (sourceVersion: number) =>
    subscriptions.created.handler(
      { payload: { userId, displayName: "Anna" }, sourceVersion } as never,
      { tx: {} } as never,
    );
  return { subscriptions, written, deliver };
};

describe("moduleUserNameSubscriptionsOf", () => {
  it("halts on failure", () => {
    expect(harness(null).subscriptions.created.onFailure).toBe("halt");
  });

  it("applies a created event", async () => {
    const { written, deliver } = harness(null);

    await deliver(1);

    expect(written).toEqual([{ userId, displayName: "Anna", sourceVersion: 1 }]);
  });

  it("ignores an older version", async () => {
    const { written, deliver } = harness(2);

    await deliver(1);

    expect(written).toEqual([]);
  });

  it("throws on a gap", async () => {
    const { written, deliver } = harness(1);

    await expect(deliver(3)).rejects.toThrow("arrived before an earlier change");
    expect(written).toEqual([]);
  });
});
