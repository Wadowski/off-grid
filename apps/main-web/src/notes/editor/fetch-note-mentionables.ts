// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListNoteMentionables, NoteMentionables } from "../types.js";

export const fetchNoteMentionables = async (
  listNoteMentionables: ListNoteMentionables,
  noteId: string,
  familyId: string | undefined,
): Promise<NoteMentionables> => {
  try {
    const list = await listNoteMentionables(noteId, familyId);
    return { status: "ready", people: list.users };
  } catch {
    return { status: "failed", people: [] };
  }
};
