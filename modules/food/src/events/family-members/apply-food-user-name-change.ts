// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withUserContext, type ModuleTransaction } from "@offgrid/db";
import { classifySourceVersion } from "@offgrid/event-bus";
import type { UserNameChange } from "@offgrid/user-projection";
import { findUserDirectorySourceVersion } from "./find-user-directory-source-version.js";
import { writeUserDirectoryEntry } from "./write-user-directory-entry.js";

export const applyFoodUserNameChange = async (
  tx: ModuleTransaction,
  change: UserNameChange,
): Promise<void> => {
  await withUserContext(tx, change.userId);
  const stored = await findUserDirectorySourceVersion(tx, change.userId);
  const outcome = classifySourceVersion(stored, change.sourceVersion);
  if (outcome === "duplicate" || outcome === "stale") {
    return;
  }
  await writeUserDirectoryEntry(tx, change);
};
