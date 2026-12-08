// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { classifySourceVersion } from "@offgrid/event-bus";
import type { UserNameChange, UserNameStore } from "./types.js";

export const applyUserNameChange = async <Tx>(
  tx: Tx,
  change: UserNameChange,
  store: UserNameStore<Tx>,
): Promise<void> => {
  await store.setUserContext(tx, change.userId);
  const stored = await store.findSourceVersion(tx, change.userId);
  const outcome = classifySourceVersion(stored, change.sourceVersion);
  if (outcome === "gap") {
    throw new Error("user name change arrived before an earlier change");
  }
  if (outcome !== "apply") {
    return;
  }
  await store.write(tx, change);
};
