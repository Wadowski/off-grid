// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import { listTrashNotes } from "./list-trash-notes.js";
import { toOwnerScope } from "./to-owner-scope.js";
import { toOwnerTrashItems } from "./to-owner-trash-items.js";
import { useNotesChanged } from "./use-notes-changed.js";
import type { NoteOwner, TrashNotesState, TrashNotesSnapshot } from "./types.js";

const INITIAL_SNAPSHOT: TrashNotesSnapshot = {
  status: "loading",
  items: [],
  nextCursor: null,
  isLoadingMore: false,
};

export const useTrashNotes = (owner: NoteOwner): TrashNotesState => {
  const familyId = toOwnerScope(owner).familyId;
  const [snapshot, setSnapshot] = useState<TrashNotesSnapshot>(INITIAL_SNAPSHOT);
  const latestRequest = useRef(0);

  const loadFirstPage = useCallback(
    async (showLoading: boolean) => {
      const token = ++latestRequest.current;
      if (showLoading) {
        setSnapshot(INITIAL_SNAPSHOT);
      }
      try {
        const page = await listTrashNotes(null, familyId);
        if (token === latestRequest.current) {
          setSnapshot({
            status: "ready",
            items: toOwnerTrashItems(page.items, owner),
            nextCursor: page.nextCursor,
            isLoadingMore: false,
          });
        }
      } catch {
        if (token === latestRequest.current && showLoading) {
          setSnapshot({ ...INITIAL_SNAPSHOT, status: "failed" });
        }
      }
    },
    [familyId, owner],
  );

  useEffect(() => {
    void loadFirstPage(true);
  }, [loadFirstPage]);

  useNotesChanged(() => {
    void loadFirstPage(false);
  });

  const loadMore = useCallback(async () => {
    const cursor = snapshot.nextCursor;
    if (cursor === null || snapshot.isLoadingMore) {
      return;
    }
    const token = latestRequest.current;
    setSnapshot((previous) => ({ ...previous, isLoadingMore: true }));
    try {
      const page = await listTrashNotes(cursor, familyId);
      if (token === latestRequest.current) {
        setSnapshot((previous) => ({
          ...previous,
          items: [...previous.items, ...toOwnerTrashItems(page.items, owner)],
          nextCursor: page.nextCursor,
          isLoadingMore: false,
        }));
      }
    } catch {
      setSnapshot((previous) => ({ ...previous, isLoadingMore: false }));
    }
  }, [familyId, owner, snapshot.isLoadingMore, snapshot.nextCursor]);

  const refresh = useCallback(() => loadFirstPage(true), [loadFirstPage]);

  return {
    status: snapshot.status,
    items: snapshot.items,
    hasMore: snapshot.nextCursor !== null,
    isLoadingMore: snapshot.isLoadingMore,
    loadMore,
    refresh,
  };
};
