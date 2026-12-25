// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withUserContext, type ModuleTransaction } from "@offgrid/db";
import { classifySourceVersion } from "@offgrid/event-bus";
import type { UserTimeZoneChange } from "../../types.js";
import { findUserTimeZoneSourceVersion } from "./find-user-time-zone-source-version.js";
import { writeUserTimeZone } from "./write-user-time-zone.js";

export const applyUserTimeZoneChange = async (
  tx: ModuleTransaction,
  change: UserTimeZoneChange,
): Promise<void> => {
  await withUserContext(tx, change.userId);
  const stored = await findUserTimeZoneSourceVersion(tx, change.userId);
  const outcome = classifySourceVersion(stored, change.sourceVersion);
  if (outcome === "duplicate" || outcome === "stale") {
    return;
  }
  await writeUserTimeZone(tx, change);
};
