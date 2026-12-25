// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { applyFamilyMemberRoleChange } from "./apply-family-member-role-change.js";
import { fakeTransaction } from "../test/fake-transaction.js";
import type { FamilyMemberRoleChange, FamilyMemberRoleStore } from "./types.js";

const familyId = randomUUID();
const userId = randomUUID();

const memoryStore = (stored: number | null) => {
  const calls: unknown[] = [];
  const store: FamilyMemberRoleStore = {
    findSourceVersion: async () => stored,
    write: async (_tx, _familyId, _userId, isAdmin, sourceVersion) => {
      calls.push({ isAdmin, sourceVersion });
    },
    updateFlag: async (_tx, _familyId, _userId, isAdmin) => {
      calls.push({ isAdmin });
    },
  };
  return { store, calls };
};

const change = (sourceVersion: number | null, isAdmin: boolean): FamilyMemberRoleChange => ({
  familyId,
  userId,
  sourceVersion,
  isAdmin,
});

const applied = async (stored: number | null, next: FamilyMemberRoleChange) => {
  const { store, calls } = memoryStore(stored);
  await applyFamilyMemberRoleChange(fakeTransaction(), next, store);
  return calls;
};

describe("applyFamilyMemberRoleChange", () => {
  it("writes the role of a first join", async () => {
    expect(await applied(null, change(1, true))).toEqual([{ isAdmin: true, sourceVersion: 1 }]);
  });

  it("stores a first event beyond version 1 without the admin flag", async () => {
    expect(await applied(null, change(3, true))).toEqual([{ isAdmin: false, sourceVersion: 3 }]);
  });

  it("changes only the flag for a role change", async () => {
    expect(await applied(1, change(null, true))).toEqual([{ isAdmin: true }]);
  });

  it("writes nothing for a duplicate or stale version", async () => {
    expect(await applied(2, change(2, true))).toEqual([]);
    expect(await applied(3, change(2, true))).toEqual([]);
  });

  it("refuses a version that arrives before an earlier one", async () => {
    await expect(applied(1, change(3, true))).rejects.toThrow("arrived before an earlier change");
  });
});
