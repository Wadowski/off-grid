// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkItem } from "@offgrid/ui";
import type { NoteLinkActions, NoteLinkRecord } from "./types.js";

export const toNoteLinkItems = (
  links: readonly NoteLinkRecord[],
  actions: NoteLinkActions,
): EntityLinkItem[] =>
  links.flatMap((link): EntityLinkItem[] => {
    const end = link.end;
    if (end === undefined || end.type === "note") {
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
