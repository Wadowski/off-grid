// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FileSearchCursor } from "../../types.js";

export const encodeFileSearchCursor = (cursor: FileSearchCursor): string =>
  Buffer.from(JSON.stringify({ name: cursor.name, fileId: cursor.fileId })).toString("base64url");
