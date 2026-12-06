// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AsyncStatus } from "../async-resource/types.js";
import type { LinkFilePickerStatusKind } from "./types.js";

export const toFilePickerStatusKind = (
  status: AsyncStatus,
  rowCount: number,
  searching: boolean,
  atDrives: boolean,
): LinkFilePickerStatusKind | null => {
  if (status === "failed") {
    return "failed";
  }
  if (status === "loading") {
    return "loading";
  }
  if (rowCount > 0) {
    return null;
  }
  if (searching) {
    return "emptySearch";
  }
  return atDrives ? "noDrives" : "empty";
};
