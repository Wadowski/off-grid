// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import { useCallback, useEffect, useRef, useState } from "react";
import type { AsyncStatus } from "../async-resource/types.js";
import type { ShareEntry, ShareLevel, SharesState } from "@offgrid/ui";
import { toShareErrorTextId } from "./to-share-error-text-id.js";
import type { ShareErrorTextIds, ShareLoaders } from "./types.js";

export const useShares = (
  resourceId: string,
  familyId: string | undefined,
  enabled: boolean,
  onNotFound: () => void,
  loaders: ShareLoaders,
  errorTextIds: ShareErrorTextIds,
): SharesState => {
  const [loadStatus, setLoadStatus] = useState<AsyncStatus>("loading");
  const [shares, setShares] = useState<readonly ShareEntry[]>([]);
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);
  const [actionErrorTextId, setActionErrorTextId] = useState<ParseKeys | null>(null);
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
  }, [resourceId]);

  const refresh = useCallback(async (): Promise<void> => {
    const scope = scopeRef.current;
    try {
      const result = await loaders.listShares(resourceId, familyId);
      if (scope?.active) {
        setShares(result.shares);
        setLoadStatus("ready");
      }
    } catch {
      if (scope?.active) {
        setLoadStatus("failed");
      }
    }
  }, [loaders, resourceId, familyId]);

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
        const textId = toShareErrorTextId(error, errorTextIds, errorTextIds.saveFailed);
        setPendingUserId(null);
        setActionErrorTextId(textId);
        if (textId === errorTextIds.forbidden) {
          await refresh();
        }
        if (textId === errorTextIds.notFound) {
          onNotFound();
        }
        return false;
      }
    },
    [refresh, onNotFound, errorTextIds],
  );

  const share = useCallback(
    (userId: string, level: ShareLevel) =>
      runChange(userId, () => loaders.shareResource(resourceId, userId, level, familyId)),
    [runChange, loaders, resourceId, familyId],
  );

  const changeLevel = useCallback(
    (userId: string, level: ShareLevel) => {
      void runChange(userId, () => loaders.changeShare(resourceId, userId, level, familyId));
    },
    [runChange, loaders, resourceId, familyId],
  );

  const remove = useCallback(
    (userId: string) => {
      void runChange(userId, () => loaders.removeShare(resourceId, userId, familyId));
    },
    [runChange, loaders, resourceId, familyId],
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
