// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FileRecord, FileSearchCursor } from "../../types.js";

export const toSearchCursor = (file: FileRecord): FileSearchCursor => ({
  name: file.name,
  fileId: file.fileId,
});
