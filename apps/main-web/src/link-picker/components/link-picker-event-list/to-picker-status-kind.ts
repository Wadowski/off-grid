// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AsyncStatus } from "../../../async-resource/types.js";
import type { LinkPickerEventStatusKind } from "./types.js";

export const toPickerStatusKind = (
  eventsStatus: AsyncStatus,
  timeZoneStatus: AsyncStatus,
  dayCount: number,
  searchText: string,
): LinkPickerEventStatusKind | null => {
  if (eventsStatus === "failed") {
    return "failed";
  }
  if (eventsStatus === "loading" || timeZoneStatus === "loading") {
    return "loading";
  }
  if (dayCount > 0) {
    return null;
  }
  return searchText.trim() === "" ? "empty" : "emptySearch";
};
