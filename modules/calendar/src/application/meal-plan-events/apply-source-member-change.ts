// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withFamilyContext, type ModuleTransaction } from "@offgrid/db";
import { writeSourceDeparture } from "../../infrastructure/source-audiences/write-source-departure.js";
import type { SourceMemberChange } from "../../types.js";
import { removeDepartedMemberEvents } from "./remove-departed-member-events.js";

export const applySourceMemberChange = async (
  tx: ModuleTransaction,
  change: SourceMemberChange,
): Promise<void> => {
  await withFamilyContext(tx, change.familyId);
  const isNewerChange = await writeSourceDeparture(tx, change);
  if (isNewerChange && change.isDeparted) {
    await removeDepartedMemberEvents(tx, change);
  }
};
