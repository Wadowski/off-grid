// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteEditorData } from "../types.js";
import { toSaveRequest } from "./to-save-request.js";

export const canToggleTodo = (data: NoteEditorData): boolean =>
  data.note !== null &&
  data.note.access !== "view" &&
  data.saved !== null &&
  data.inFlight === false &&
  data.conflict === false &&
  toSaveRequest(data.draft, data.saved) === null;
