// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useMemo } from "react";
import { toLinkedIds } from "../../relations/to-linked-ids.js";
import { useEntityLinkItems } from "../../relations/use-entity-link-items.js";
import type { Drive } from "../../files/types.js";
import { subscribeNotesChanged } from "../subscribe-notes-changed.js";
import type { NoteLinkItemsState } from "./types.js";

export const useNoteLinkItems = (
  noteId: string,
  familyId: Drive["familyId"],
  removable: boolean,
): NoteLinkItemsState => {
  const state = useEntityLinkItems(
    "note",
    noteId,
    familyId ?? undefined,
    removable,
    subscribeNotesChanged,
  );
  const linkedFileIds = useMemo(() => toLinkedIds(state.links, "file"), [state.links]);
  const linkedEventIds = useMemo(() => toLinkedIds(state.links, "calendar-event"), [state.links]);
  return { ...state, linkedFileIds, linkedEventIds };
};
