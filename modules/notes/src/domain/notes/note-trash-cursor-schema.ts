// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

export const noteTrashCursorSchema = z.strictObject({
  deletedAt: z.iso.datetime(),
  noteId: z.uuid(),
});
