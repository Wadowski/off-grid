// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { familyMemberAddedV1 } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import { describe, expect, it } from "vitest";
import { fakeTransaction } from "../test/fake-transaction.js";
import { createFamilyMemberRoleHandler } from "./create-family-member-role-handler.js";
import type { FamilyMemberRoleEvent, FamilyMemberRoleStore } from "./types.js";

const db = {
  $transaction: async <Result>(callback: (tx: unknown) => Promise<Result>) =>
    callback(fakeTransaction()),
} as unknown as ModuleDatabase;

const joined = (familyId: string | null) =>
  ({
    type: familyMemberAddedV1.name,
    familyId,
    sourceVersion: 1,
    payload: { userId: "5b2f6a8e-1c3d-4e5f-8a9b-0c1d2e3f4a5b", role: "admin" },
  }) as unknown as FamilyMemberRoleEvent;

const recordingStore = () => {
  const writes: boolean[] = [];
  const store: FamilyMemberRoleStore = {
    findSourceVersion: async () => null,
    write: async (_tx, _familyId, _userId, isAdmin) => {
      writes.push(isAdmin);
    },
    updateFlag: async () => undefined,
  };
  return { store, writes };
};

describe("createFamilyMemberRoleHandler", () => {
  it("applies a joined event through the store it was created with", async () => {
    const { store, writes } = recordingStore();

    await createFamilyMemberRoleHandler(store)(db, joined("7f9c24e8-3b1a-4d5e-9a6b-1c2d3e4f5a6b"));

    expect(writes).toEqual([true]);
  });

  it("refuses an event without a family before it writes", async () => {
    const { store, writes } = recordingStore();

    await expect(createFamilyMemberRoleHandler(store)(db, joined(null))).rejects.toThrow();
    expect(writes).toEqual([]);
  });
});
