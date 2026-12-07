// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableEnd } from "../../types.js";

export const toCrossEntityLinkEnd = (end: LinkableEnd) => {
  if (end.entityType === "file") {
    return {
      type: "file" as const,
      id: end.entityId,
      title: end.title,
      isFolder: end.isFolder,
      driveId: end.driveId,
    };
  }
  if (end.entityType === "note") {
    return { type: "note" as const, id: end.entityId, title: end.title };
  }
  return { type: "calendar-event" as const, id: end.entityId, title: end.title };
};
