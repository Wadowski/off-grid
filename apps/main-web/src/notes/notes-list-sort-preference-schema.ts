// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

export const notesListSortPreferenceSchema = z.object({
  sort: z.enum(["updated", "created", "title"]),
});
