// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import { webNotesClient } from "../../api/web-api-client.js";
import type { AsyncStatus } from "../../async-resource/types.js";
import { toShareErrorTextId } from "./to-share-error-text-id.js";
import type { NoteShare, NoteShareLevel, NoteSharesState, ShareErrorTextId } from "./types.js";

export const useNoteShares = (
  noteId: string,
  familyId: string | undefined,
  enabled: boolean,
  onNotFound: () => void,
): NoteSharesState => {
  const [loadStatus, setLoadStatus] = useState<AsyncStatus>("loading");
  const [shares, setShares] = useState<readonly NoteShare[]>([]);
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);
  const [actionErrorTextId, setActionErrorTextId] = useState<ShareErrorTextId | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const scopeRef = useRef<{ active: boolean } | null>(null);

  useEffect(() => {
    const scope = { active: true };
    scopeRef.current = scope;
    setLoadStatus("loading");
    setShares([]);
    return () => {
      scope.active = false;
    };
  }, [noteId]);

  const refresh = useCallback(async (): Promise<void> => {
    const scope = scopeRef.current;
    try {
      const result = await webNotesClient.listNoteShares(noteId, familyId);
      if (scope?.active) {
        setShares(result.shares);
        setLoadStatus("ready");
      }
    } catch {
      if (scope?.active) {
        setLoadStatus("failed");
      }
    }
  }, [noteId, familyId]);

  useEffect(() => {
    if (enabled) {
      void refresh();
    }
  }, [enabled, refresh, reloadCount]);

  const reload = useCallback(() => {
    setLoadStatus("loading");
    setReloadCount((count) => count + 1);
  }, []);

  const runChange = useCallback(
    async (userId: string, action: () => Promise<unknown>): Promise<boolean> => {
      setPendingUserId(userId);
      setActionErrorTextId(null);
      try {
        await action();
        setPendingUserId(null);
        await refresh();
        return true;
      } catch (error) {
        const textId = toShareErrorTextId(error, "notes.share.saveFailed");
        setPendingUserId(null);
        setActionErrorTextId(textId);
        if (textId === "notes.share.forbidden") {
          await refresh();
        }
        if (textId === "notes.share.notFound") {
          onNotFound();
        }
        return false;
      }
    },
    [refresh, onNotFound],
  );

  const share = useCallback(
    (userId: string, level: NoteShareLevel) =>
      runChange(userId, () =>
        webNotesClient.shareNote(noteId, { sharedWithUserId: userId, accessType: level }, familyId),
      ),
    [runChange, noteId, familyId],
  );

  const changeLevel = useCallback(
    (userId: string, level: NoteShareLevel) => {
      void runChange(userId, () =>
        webNotesClient.updateNoteShare(noteId, userId, { accessType: level }, familyId),
      );
    },
    [runChange, noteId, familyId],
  );

  const remove = useCallback(
    (userId: string) => {
      void runChange(userId, () => webNotesClient.removeNoteShare(noteId, userId, familyId));
    },
    [runChange, noteId, familyId],
  );

  return {
    loadStatus,
    shares,
    pendingUserId,
    actionErrorTextId,
    reload,
    share,
    changeLevel,
    remove,
  };
};
