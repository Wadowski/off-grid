// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useOpenEventRoute } from "../../calendar-events/use-open-event-route.js";
import type { Drive, RemoveLinkTarget } from "../../files/types.js";
import { toFileDetailsPath } from "../../files/to-file-details-path.js";
import { toNoteLinkItems } from "./to-note-link-items.js";
import { useNoteLinks } from "./use-note-links.js";
import type { NoteLinkItemsState } from "./types.js";

export const useNoteLinkItems = (
  noteId: string,
  familyId: Drive["familyId"],
  removable: boolean,
): NoteLinkItemsState => {
  const state = useNoteLinks(noteId, familyId);
  const [removeTarget, setRemoveTarget] = useState<RemoveLinkTarget | null>(null);
  const navigate = useNavigate();
  const openEvent = useOpenEventRoute();
  const items = useMemo(
    () =>
      toNoteLinkItems(state.links, {
        openEvent,
        openFile: (driveId, fileId) => navigate(toFileDetailsPath(driveId, fileId)),
        requestRemove: removable ? setRemoveTarget : undefined,
      }),
    [state.links, navigate, openEvent, removable],
  );
  return {
    status: state.status,
    items,
    removeTarget,
    cancelRemove: () => setRemoveTarget(null),
    retry: state.retry,
    reload: state.reload,
  };
};
