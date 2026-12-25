// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webNotesClient } from "../../api/web-api-client.js";
import { useMentionables } from "../../mentions/use-mentionables.js";

export const useNoteMentionables = (noteId: string, familyId: string | undefined) =>
  useMentionables(
    async () => (await webNotesClient.listNoteMentionables(noteId, familyId)).users,
    `${noteId}:${familyId ?? ""}`,
  );
