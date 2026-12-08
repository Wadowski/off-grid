// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Client } from "pg";

export const seedNoteShare = async (
  admin: Client,
  noteId: string,
  sharedWithUserId: string,
  sharedByUserId: string,
  accessType: "view" | "edit",
): Promise<void> => {
  await admin.query(
    "INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id) VALUES ($1, $2, $3, $4, $4)",
    [noteId, sharedWithUserId, accessType, sharedByUserId],
  );
};
