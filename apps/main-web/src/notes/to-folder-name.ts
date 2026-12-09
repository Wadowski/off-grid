// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteFolder } from "./types.js";

export const toFolderName = (folder: string, folders: readonly NoteFolder[]): string | null =>
  folders.find((candidate) => candidate.id === folder)?.name ?? null;
