// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withUserContext, type ModuleTransaction } from "@offgrid/db";
import { classifySourceVersion } from "@offgrid/event-bus";
import { findUserNameSourceVersion } from "../../infrastructure/user-names/find-user-name-source-version.js";
import { writeUserName } from "../../infrastructure/user-names/write-user-name.js";
import type { UserNameChange } from "../../types.js";

export const applyUserNameChange = async (
  tx: ModuleTransaction,
  change: UserNameChange,
): Promise<void> => {
  await withUserContext(tx, change.userId);
  const stored = await findUserNameSourceVersion(tx, change.userId);
  const outcome = classifySourceVersion(stored, change.sourceVersion);
  if (outcome === "gap") {
    throw new Error("user name change arrived before an earlier change");
  }
  if (outcome !== "apply") {
    return;
  }
  await writeUserName(tx, change);
};
