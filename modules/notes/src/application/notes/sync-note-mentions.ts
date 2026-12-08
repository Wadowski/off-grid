// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { withNotesMentionsContext } from "@offgrid/db";
import { publishNoteMentionAdded } from "../../events/notes/publish-note-mention-added.js";
import { deleteNoteMentions } from "../../infrastructure/mentions/delete-note-mentions.js";
import { findActiveDisplayNames } from "../../infrastructure/mentions/find-active-display-names.js";
import { insertNoteMentions } from "../../infrastructure/mentions/insert-note-mentions.js";
import { readStoredMentionedUserIds } from "../../infrastructure/mentions/read-stored-mentioned-user-ids.js";
import { findMentionCandidates } from "../../domain/notes/find-mention-candidates.js";
import { selectNewMentions } from "../../domain/notes/select-new-mentions.js";
import { MAX_NOTE_MENTIONS } from "../../constants.js";
import type { NoteRecord, NotesActor } from "../../types.js";
import { readMentionAudience } from "./read-mention-audience.js";

export const syncNoteMentions = async (
  tx: ModuleTransaction,
  actor: NotesActor,
  note: NoteRecord,
  content: string,
): Promise<void> => {
  await withNotesMentionsContext(tx);
  const [author] = await findActiveDisplayNames(tx, [actor.userId]);
  if (author === undefined) {
    return;
  }
  const audience = await readMentionAudience(tx, note, actor.userId);
  const mentionedUserIds = findMentionCandidates(content, audience).slice(0, MAX_NOTE_MENTIONS);
  const storedUserIds = await readStoredMentionedUserIds(tx, note.id);
  await deleteNoteMentions(tx, note.id, selectNewMentions(storedUserIds, mentionedUserIds));
  const addedUserIds = selectNewMentions(mentionedUserIds, storedUserIds);
  await insertNoteMentions(tx, note.id, note, addedUserIds);
  for (const mentionedUserId of addedUserIds) {
    await publishNoteMentionAdded(tx, note, note.version, {
      noteId: note.id,
      mentionedUserId,
      mentionedByUserId: actor.userId,
      mentionedByDisplayName: author.displayName,
    });
  }
};
