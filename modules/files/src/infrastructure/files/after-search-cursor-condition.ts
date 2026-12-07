// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FileSearchCursor } from "../../types.js";

export const afterSearchCursorCondition = (cursor: FileSearchCursor) => ({
  OR: [{ name: { gt: cursor.name } }, { name: cursor.name, fileId: { gt: cursor.fileId } }],
});
