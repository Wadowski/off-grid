// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { applyUserNameChange } from "./apply-user-name-change.js";
import type { UserNameChange, UserNameStore } from "./types.js";

const memoryStore = (initial: number | null = null) => {
  const written: UserNameChange[] = [];
  const contexts: string[] = [];
  const store: UserNameStore<object> = {
    setUserContext: async (_tx, userId) => {
      contexts.push(userId);
    },
    findSourceVersion: async () => initial,
    write: async (_tx, change) => {
      written.push(change);
    },
  };
  return { store, written, contexts };
};

const change = (sourceVersion: number): UserNameChange => ({
  userId: "u1",
  displayName: "Anna",
  sourceVersion,
});

describe("applyUserNameChange", () => {
  it("writes the first change after setting the user context", async () => {
    const { store, written, contexts } = memoryStore();

    await applyUserNameChange({}, change(1), store);

    expect(contexts).toEqual(["u1"]);
    expect(written).toEqual([change(1)]);
  });

  it("writes the next version", async () => {
    const { store, written } = memoryStore(1);

    await applyUserNameChange({}, change(2), store);

    expect(written).toEqual([change(2)]);
  });

  it("ignores an older and a repeated version", async () => {
    const { store, written } = memoryStore(2);

    await applyUserNameChange({}, change(1), store);
    await applyUserNameChange({}, change(2), store);

    expect(written).toEqual([]);
  });

  it("throws on a gap without writing", async () => {
    const { store, written } = memoryStore(1);

    await expect(applyUserNameChange({}, change(3), store)).rejects.toThrow(
      "arrived before an earlier change",
    );
    expect(written).toEqual([]);
  });
});
