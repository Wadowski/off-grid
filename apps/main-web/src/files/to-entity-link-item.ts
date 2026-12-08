// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkItem } from "@offgrid/ui";
import type { FileLink, RemoveLinkTarget } from "./types.js";

export const toEntityLinkItem = (
  link: FileLink,
  openEvent: (eventId: string) => void,
  requestRemove?: (target: RemoveLinkTarget) => void,
): EntityLinkItem[] => {
  const end = link.end;
  if (end === undefined) {
    return [];
  }
  if (end.type === "note") {
    return [];
  }
  const onRemove =
    requestRemove !== undefined && link.canRemove
      ? () => requestRemove({ id: link.id, title: end.title })
      : undefined;
  if (end.type === "calendar-event") {
    return [
      {
        id: link.id,
        entityType: "calendar-event",
        title: end.title,
        onActivate: () => openEvent(end.id),
        onRemove,
      },
    ];
  }
  return [
    {
      id: link.id,
      entityType: "file",
      isFolder: end.isFolder,
      title: end.title,
      onRemove,
    },
  ];
};
