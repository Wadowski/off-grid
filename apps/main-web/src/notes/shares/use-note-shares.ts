// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useShares } from "../../shares/use-shares.js";
import type { NoteSharesState } from "./types.js";
import { NOTE_SHARE_ERROR_TEXT_IDS } from "./constants.js";
import { NOTE_SHARE_LOADERS } from "./note-share-loaders.js";

export const useNoteShares = (
  noteId: string,
  familyId: string | undefined,
  enabled: boolean,
  onNotFound: () => void,
): NoteSharesState =>
  useShares(noteId, familyId, enabled, onNotFound, NOTE_SHARE_LOADERS, NOTE_SHARE_ERROR_TEXT_IDS);
