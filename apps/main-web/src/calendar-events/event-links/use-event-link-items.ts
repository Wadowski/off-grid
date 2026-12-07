// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toFileDetailsPath } from "../../files/to-file-details-path.js";
import { useOpenEventRoute } from "../use-open-event-route.js";
import { toEventLinkItems } from "./to-event-link-items.js";
import { toLinkedFileIds } from "../../files/to-linked-file-ids.js";
import { useEventLinks } from "./use-event-links.js";
import type { EventLinkItemsState } from "./types.js";

export const useEventLinkItems = (
  eventId: string | undefined,
  familyId: string | undefined,
): EventLinkItemsState => {
  const state = useEventLinks(eventId, familyId);
  const navigate = useNavigate();
  const openEvent = useOpenEventRoute();
  const items = useMemo(
    () =>
      toEventLinkItems(state.links, {
        openEvent,
        openFile: (driveId, fileId) => navigate(toFileDetailsPath(driveId, fileId)),
      }),
    [state.links, navigate, openEvent],
  );
  const linkedFileIds = useMemo(() => toLinkedFileIds(state.links), [state.links]);
  return {
    status: state.status,
    items,
    linkedFileIds,
    retry: state.retry,
    reload: state.reload,
  };
};
