// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { buildSharedResource, highestAccess } from "@offgrid/access-control";
import type { NoteAccess, NoteOwner } from "../../types.js";
import { noteOwnerGroup } from "./note-owner-group.js";

export const resolveNoteAccess = (
  owner: NoteOwner,
  userId: string,
  shareAccess: NoteAccess | null,
): NoteAccess => {
  if (owner.ownerFamilyId !== null && shareAccess === null) {
    return "edit";
  }
  const subject = { userId, groups: [{ id: userId, kind: "user" as const }] };
  const shares = shareAccess === null ? [] : [{ sharedWithUserId: userId, access: shareAccess }];
  const resource = buildSharedResource(noteOwnerGroup(owner), shares);
  return highestAccess(subject, resource) ?? "view";
};
