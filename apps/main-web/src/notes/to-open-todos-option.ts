// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListOptions } from "./types.js";

export const toOpenTodosOption = (openTodosOnly: boolean): Partial<NoteListOptions> =>
  openTodosOnly ? { hasOpenTodos: "true" } : {};
