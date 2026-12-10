// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteSavedSnapshot, NoteSnapshotRequest } from "../types.js";

export const toSavedSnapshot = (
  previous: NoteSavedSnapshot,
  request: NoteSnapshotRequest,
  version: number,
): NoteSavedSnapshot => ({
  title: request.title ?? previous.title,
  content: request.content ?? previous.content,
  version,
});
