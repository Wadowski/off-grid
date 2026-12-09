// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { buildNoteResource, highestAccess } from "@offgrid/access-control";
import type { NoteAccess, NoteOwner } from "../../types.js";
import { noteOwnerGroup } from "./note-owner-group.js";
import { noteSubjectGroups } from "./note-subject-groups.js";

export const resolveNoteAccess = (
  owner: NoteOwner,
  userId: string,
  shareAccess: NoteAccess | null,
): NoteAccess => {
  const subject = {
    userId,
    groups: noteSubjectGroups(owner, userId, shareAccess),
  };
  const shares =
    shareAccess === null ? [] : [{ sharedWithUserId: userId, access: shareAccess }];
  const resource = buildNoteResource(noteOwnerGroup(owner), shares);
  return highestAccess(subject, resource) ?? "view";
};
