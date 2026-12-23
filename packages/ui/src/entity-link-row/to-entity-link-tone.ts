// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkTone, EntityLinkType } from "./types.js";

export const toEntityLinkTone = (
  entityType: EntityLinkType,
  isFolder: boolean | undefined,
): EntityLinkTone => {
  if (entityType === "calendar-event") {
    return "event";
  }
  if (entityType === "note") {
    return "note";
  }
  if (entityType === "list") {
    return "list";
  }
  return isFolder === true ? "folder" : "file";
};
