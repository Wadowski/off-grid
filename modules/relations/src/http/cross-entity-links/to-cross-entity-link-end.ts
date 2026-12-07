// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableEnd } from "../../types.js";

export const toCrossEntityLinkEnd = (end: LinkableEnd) =>
  end.entityType === "file"
    ? {
        type: "file" as const,
        id: end.entityId,
        title: end.title,
        isFolder: end.isFolder,
        driveId: end.driveId,
      }
    : { type: "calendar-event" as const, id: end.entityId, title: end.title };
