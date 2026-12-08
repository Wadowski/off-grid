// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withUserContext, type ModuleDatabase } from "@offgrid/db";
import { findNoteSharedNotice } from "../../infrastructure/inbox/find-note-shared-notice.js";
import { findUserDisplayName } from "../../infrastructure/user-names/find-user-display-name.js";

export interface NoteSharedContext {
  readonly alreadyNoticed: boolean;
  readonly sharedByDisplayName: string;
}

export const readNoteSharedContext = (
  db: ModuleDatabase,
  recipientUserId: string,
  sharedByUserId: string,
  noteId: string,
): Promise<NoteSharedContext> =>
  db.$transaction(async (tx) => {
    await withUserContext(tx, recipientUserId);
    return {
      alreadyNoticed: await findNoteSharedNotice(tx, recipientUserId, noteId),
      sharedByDisplayName: (await findUserDisplayName(tx, sharedByUserId)) ?? "",
    };
  });
