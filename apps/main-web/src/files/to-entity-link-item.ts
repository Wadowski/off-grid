// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkItem } from "@offgrid/ui";
import type { FileLink } from "./types.js";

export const toEntityLinkItem = (
  link: FileLink,
  openEvent: (eventId: string) => void,
): EntityLinkItem[] => {
  const end = link.end;
  if (end === undefined) {
    return [];
  }
  if (end.type === "note") {
    return [];
  }
  if (end.type === "calendar-event") {
    return [
      {
        id: link.id,
        entityType: "calendar-event",
        title: end.title,
        onActivate: () => openEvent(end.id),
      },
    ];
  }
  return [
    {
      id: link.id,
      entityType: "file",
      isFolder: end.isFolder,
      title: end.title,
    },
  ];
};
