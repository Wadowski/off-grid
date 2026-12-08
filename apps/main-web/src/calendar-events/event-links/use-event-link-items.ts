// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toFileDetailsPath } from "../../files/to-file-details-path.js";
import { useOpenEventRoute } from "../use-open-event-route.js";
import { toEventLinkItems } from "./to-event-link-items.js";
import { toLinkedFileIds } from "../../files/to-linked-file-ids.js";
import { useEventLinks } from "./use-event-links.js";
import type { RemoveLinkTarget } from "../../files/types.js";
import type { EventLinkItemsState } from "./types.js";

export const useEventLinkItems = (
  eventId: string | undefined,
  familyId: string | undefined,
  removable: boolean,
): EventLinkItemsState => {
  const state = useEventLinks(eventId, familyId);
  const [removeTarget, setRemoveTarget] = useState<RemoveLinkTarget | null>(null);
  const navigate = useNavigate();
  const openEvent = useOpenEventRoute();
  const items = useMemo(
    () =>
      toEventLinkItems(state.links, {
        openEvent,
        openFile: (driveId, fileId) => navigate(toFileDetailsPath(driveId, fileId)),
        requestRemove: removable ? setRemoveTarget : undefined,
      }),
    [state.links, navigate, openEvent, removable],
  );
  const linkedFileIds = useMemo(() => toLinkedFileIds(state.links), [state.links]);
  return {
    status: state.status,
    items,
    linkedFileIds,
    removeTarget,
    cancelRemove: () => setRemoveTarget(null),
    retry: state.retry,
    reload: state.reload,
  };
};
