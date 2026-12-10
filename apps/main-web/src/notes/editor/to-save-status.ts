// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteSaveFlags, NoteSaveStatus } from "../types.js";

export const toSaveStatus = (flags: NoteSaveFlags): NoteSaveStatus => {
  if (flags.conflict) {
    return "conflict";
  }
  if (flags.failed) {
    return "failed";
  }
  if (flags.inFlight) {
    return "saving";
  }
  return flags.hasUnsavedChanges ? "dirty" : "saved";
};
