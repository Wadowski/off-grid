// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteSaveStatus } from "../types.js";

export const toSaveIndicatorTextId = (
  status: Exclude<NoteSaveStatus, "conflict">,
):
  | "notes.editor.saved"
  | "notes.editor.saving"
  | "notes.editor.dirty"
  | "notes.editor.saveFailed" => {
  switch (status) {
    case "saved":
      return "notes.editor.saved";
    case "saving":
      return "notes.editor.saving";
    case "dirty":
      return "notes.editor.dirty";
    case "failed":
      return "notes.editor.saveFailed";
  }
};
