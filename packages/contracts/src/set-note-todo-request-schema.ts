// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { noteTodoDueOnSchema } from "./note-todo-due-on-schema.js";

export const setNoteTodoRequestSchema = z.strictObject({
  dueOn: noteTodoDueOnSchema.nullable().optional(),
});
