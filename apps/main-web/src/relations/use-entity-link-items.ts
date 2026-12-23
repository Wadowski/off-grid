// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkMode } from "@offgrid/ui";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useOpenEventRoute } from "../calendar-events/use-open-event-route.js";
import { toFileDetailsPath } from "../files/to-file-details-path.js";
import type { RemoveLinkTarget } from "../files/types.js";
import { useOpenListRoute } from "../lists/use-open-list-route.js";
import { useOpenNoteRoute } from "../notes/use-open-note-route.js";
import { toEntityLinkItems } from "./to-entity-link-items.js";
import { useEntityLinks } from "./use-entity-links.js";
import type { EntityLinkItemsState, EntityLinkType, EntityLinksSubscribe } from "./types.js";

export const useEntityLinkItems = (
  entityType: EntityLinkType,
  entityId: string | undefined,
  familyId: string | undefined,
  mode: EntityLinkMode,
  subscribe: EntityLinksSubscribe,
): EntityLinkItemsState => {
  const state = useEntityLinks(entityType, entityId, familyId, subscribe);
  const [removeTarget, setRemoveTarget] = useState<RemoveLinkTarget | null>(null);
  const navigate = useNavigate();
  const openEvent = useOpenEventRoute();
  const openNote = useOpenNoteRoute();
  const openList = useOpenListRoute();
  const items = useMemo(
    () =>
      toEntityLinkItems(state.links, {
        openEvent,
        openNote,
        openList,
        openFile: (driveId, fileId) => navigate(toFileDetailsPath(driveId, fileId)),
        requestRemove: mode === "edit" ? setRemoveTarget : undefined,
      }),
    [state.links, navigate, openEvent, openNote, openList, mode],
  );
  return {
    status: state.status,
    links: state.links,
    items,
    removeTarget,
    cancelRemove: () => setRemoveTarget(null),
    retry: state.retry,
    reload: state.reload,
  };
};
