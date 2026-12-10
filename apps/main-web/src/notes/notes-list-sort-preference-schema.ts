// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteListSortSchema } from "@offgrid/contracts";
import { z } from "zod";

// The sorts the sort menu offers. The to-do view's end-date order (due) is not one of them.
export const notesListSortValueSchema = noteListSortSchema.exclude(["due"]);

export const notesListSortPreferenceSchema = z.object({
  sort: notesListSortValueSchema,
});
