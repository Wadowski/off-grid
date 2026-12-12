// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webRelationsClient } from "../../api/web-api-client.js";
import type { Drive } from "../../files/types.js";
import { notifyNotesChanged } from "../notify-notes-changed.js";

export const linkEventToNote = async (
  noteId: string,
  eventId: string,
  familyId: Drive["familyId"],
): Promise<void> => {
  await webRelationsClient.createCrossEntityLink(
    { sourceType: "note", sourceId: noteId, targetType: "calendar-event", targetId: eventId },
    familyId ?? undefined,
  );
  notifyNotesChanged();
};
