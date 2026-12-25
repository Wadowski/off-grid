// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import { webListsClient } from "../../api/web-api-client.js";
import { useSharedFallbackRefresh } from "../../shares/use-shared-fallback-refresh.js";
import { applyListItemChange } from "./apply-list-item-change.js";
import { EMPTY_LIST_ITEMS_STATE } from "./constants.js";
import { isListVersionConflict } from "../is-list-version-conflict.js";
import { mergeListItemPage } from "./merge-list-item-page.js";
import { removeListItem } from "./remove-list-item.js";
import type { ListItem, ListItemsState, ListItemWriteOutcome } from "./types.js";

export const useListItems = (listId: string | null) => {
  const [state, setState] = useState<ListItemsState>(EMPTY_LIST_ITEMS_STATE);
  const stateRef = useRef(state);
  stateRef.current = state;
  const pendingCounts = useRef(new Map<string, number>());
  const latestLoad = useRef(0);

  const countPending = (itemId: string): number => pendingCounts.current.get(itemId) ?? 0;

  const beginWrite = (itemId: string): void => {
    pendingCounts.current.set(itemId, countPending(itemId) + 1);
  };

  const endWrite = (itemId: string): number => {
    const remaining = Math.max(0, countPending(itemId) - 1);
    if (remaining === 0) {
      pendingCounts.current.delete(itemId);
    } else {
      pendingCounts.current.set(itemId, remaining);
    }
    return remaining;
  };

  const pendingItemIds = (): ReadonlySet<string> => new Set([...pendingCounts.current.keys()]);

  const load = useCallback(async (): Promise<void> => {
    if (listId === null) {
      return;
    }
    const token = ++latestLoad.current;
    try {
      const page = await webListsClient.listListItems(listId);
      if (token !== latestLoad.current) {
        return;
      }
      setState((current) => {
        const merged = mergeListItemPage(current.items, page.items, pendingItemIds());
        return {
          status: "ready",
          items: merged.items,
          notice: merged.changedByOthers ? "changedByOthers" : current.notice,
        };
      });
    } catch {
      if (token === latestLoad.current) {
        setState((current) => ({
          ...current,
          status: current.status === "ready" ? "ready" : "failed",
        }));
      }
    }
  }, [listId]);

  useEffect(() => {
    pendingCounts.current.clear();
    setState(EMPTY_LIST_ITEMS_STATE);
    void load();
  }, [load]);

  useSharedFallbackRefresh(load);

  const writeItem = useCallback(
    async (
      itemId: string,
      change: Partial<ListItem>,
      send: (expectedVersion: number) => Promise<ListItem>,
    ): Promise<ListItemWriteOutcome> => {
      const before = stateRef.current.items.find((item) => item.id === itemId);
      if (before === undefined) {
        return "failed";
      }
      beginWrite(itemId);
      setState((current) => ({
        ...current,
        items: applyListItemChange(current.items, itemId, change),
      }));
      try {
        const saved = await send(before.version);
        const remaining = endWrite(itemId);
        setState((current) => ({
          ...current,
          items:
            remaining === 0 ? applyListItemChange(current.items, itemId, saved) : current.items,
        }));
        return "saved";
      } catch (error) {
        const remaining = endWrite(itemId);
        if (isListVersionConflict(error)) {
          await load();
          setState((current) => ({ ...current, notice: "conflict" }));
          return "conflict";
        }
        setState((current) => ({
          ...current,
          items:
            remaining === 0 ? applyListItemChange(current.items, itemId, before) : current.items,
        }));
        return "failed";
      }
    },
    [load],
  );

  const removeItem = useCallback(
    async (itemId: string, send: () => Promise<unknown>): Promise<ListItemWriteOutcome> => {
      beginWrite(itemId);
      setState((current) => ({ ...current, items: removeListItem(current.items, itemId) }));
      try {
        await send();
        endWrite(itemId);
        return "saved";
      } catch {
        endWrite(itemId);
        await load();
        return "failed";
      }
    },
    [load],
  );

  const insertItem = useCallback((item: ListItem): void => {
    setState((current) => ({ ...current, items: [...current.items, item] }));
  }, []);

  const dismissNotice = useCallback((): void => {
    setState((current) => ({ ...current, notice: "none" }));
  }, []);

  return { state, reload: load, writeItem, removeItem, insertItem, dismissNotice };
};
