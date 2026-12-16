// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import type { NoteNavigationState } from "./types.js";

export const noteNavigationStateSchema = z.object({
  openInEditMode: z.boolean(),
}) satisfies z.ZodType<NoteNavigationState>;
