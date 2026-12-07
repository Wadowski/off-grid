// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FOLDER_MAX_DEPTH } from "../constants.js";
import type { LinkableNoteRow, NoteFolderChainRow } from "../types.js";
import { isChainLive } from "./is-chain-live.js";

export const isNoteLive = (
  note: LinkableNoteRow,
  folderRows: ReadonlyMap<string, NoteFolderChainRow>,
): boolean =>
  note.deletedAt === null &&
  (note.folderId === null || isChainLive(folderRows, note.folderId, FOLDER_MAX_DEPTH - 1));
