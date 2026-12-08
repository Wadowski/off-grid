// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { familyMemberRemovedV1 } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import type { EventOf } from "@offgrid/event-bus";
import { writeAsUser } from "../../application/write-as-user.js";
import { removeSharesMadeBy } from "./remove-shares-made-by.js";
import { resolveSharerLeftActor } from "./resolve-sharer-left-actor.js";

export const removeSharesOfFormerMember = async (
  db: ModuleDatabase,
  event: EventOf<typeof familyMemberRemovedV1>,
): Promise<void> => {
  if (event.familyId === null) {
    throw new Error("family member event without a family");
  }
  const familyId = event.familyId;
  const leftUserId = event.payload.userId;
  const actor = await resolveSharerLeftActor(db, familyId, leftUserId);
  if (actor === null) {
    return;
  }
  await writeAsUser(db, actor, (tx) => removeSharesMadeBy(tx, familyId, leftUserId));
};
