// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkItem } from "@offgrid/ui";
import type { CrossEntityLink } from "./types.js";

export const toEntityLinkItem = (link: CrossEntityLink, viewedEntityId: string): EntityLinkItem => {
  if (link.end !== undefined) {
    return link.end.type === "file"
      ? { id: link.id, entityType: "file", isFolder: link.end.isFolder, title: link.end.title }
      : { id: link.id, entityType: "calendar-event", title: link.end.title };
  }
  const otherEndIsTarget = link.sourceId === viewedEntityId;
  return {
    id: link.id,
    entityType: otherEndIsTarget ? link.targetType : link.sourceType,
    title: link.title,
  };
};
