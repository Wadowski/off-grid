// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { NOTE_TODO_TEXT_MAX_LENGTH } from "./constants.js";

export const noteTodoItemSchema = z.strictObject({
  index: z.number().int().min(0),
  text: z.string().max(NOTE_TODO_TEXT_MAX_LENGTH),
});
