// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkItem } from "@offgrid/ui";
import type { EventLinkActions, EventLinkRecord } from "./types.js";

export const toEventLinkItems = (
  links: readonly EventLinkRecord[],
  actions: EventLinkActions,
): EntityLinkItem[] =>
  links.flatMap((link): EntityLinkItem[] => {
    const end = link.end;
    if (end === undefined) {
      return [];
    }
    const requestRemove = actions.requestRemove;
    const onRemove =
      requestRemove !== undefined && link.canRemove
        ? () => requestRemove({ id: link.id, title: end.title })
        : undefined;
    if (end.type === "file") {
      return [
        {
          id: link.id,
          entityType: "file",
          isFolder: end.isFolder,
          title: end.title,
          onActivate: () => actions.openFile(end.driveId, end.id),
          onRemove,
        },
      ];
    }
    return [
      {
        id: link.id,
        entityType: "calendar-event",
        title: end.title,
        onActivate: () => actions.openEvent(end.id),
        onRemove,
      },
    ];
  });
