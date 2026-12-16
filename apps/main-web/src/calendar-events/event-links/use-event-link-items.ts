// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkMode } from "@offgrid/ui";
import { useMemo } from "react";
import { toLinkedFileIds } from "../../files/to-linked-file-ids.js";
import { toLinkedIds } from "../../relations/to-linked-ids.js";
import { useEntityLinkItems } from "../../relations/use-entity-link-items.js";
import { subscribeEventsChanged } from "../subscribe-events-changed.js";
import type { EventLinkItemsState } from "./types.js";

export const useEventLinkItems = (
  eventId: string | undefined,
  familyId: string | undefined,
  mode: EntityLinkMode,
): EventLinkItemsState => {
  const state = useEntityLinkItems(
    "calendar-event",
    eventId,
    familyId,
    mode,
    subscribeEventsChanged,
  );
  const linkedEventIds = useMemo(() => toLinkedIds(state.links, "calendar-event"), [state.links]);
  const linkedFileIds = useMemo(() => toLinkedFileIds(state.links), [state.links]);
  const linkedNoteIds = useMemo(() => toLinkedIds(state.links, "note"), [state.links]);
  return { ...state, linkedEventIds, linkedFileIds, linkedNoteIds };
};
