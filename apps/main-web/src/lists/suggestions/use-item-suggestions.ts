// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listItemSuggestionListQuerySchema } from "@offgrid/contracts";
import { useEffect, useRef, useState } from "react";
import { webListsClient } from "../../api/web-api-client.js";
import { LIST_ITEM_SUGGESTION_DEBOUNCE_MS, LIST_ITEM_SUGGESTION_LIMIT } from "./constants.js";
import type { ItemSuggestionResult, ItemSuggestionState } from "./types.js";

export const useItemSuggestions = (listId: string, text: string): ItemSuggestionState => {
  const query = text.trim();
  const allowed = listItemSuggestionListQuerySchema.safeParse({ q: query }).success;
  const [result, setResult] = useState<ItemSuggestionResult | null>(null);
  const requestRef = useRef(0);

  useEffect(() => {
    requestRef.current += 1;
    const requestId = requestRef.current;
    if (!allowed) {
      setResult(null);
      return undefined;
    }
    const settle = (items: ItemSuggestionResult["items"]): void => {
      if (requestId === requestRef.current) {
        setResult({ listId, query, items });
      }
    };
    const timer = setTimeout(() => {
      webListsClient
        .listItemSuggestions(listId, { q: query, limit: LIST_ITEM_SUGGESTION_LIMIT })
        .then(
          (page) => settle(page.items),
          () => settle([]),
        );
    }, LIST_ITEM_SUGGESTION_DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      requestRef.current += 1;
    };
  }, [listId, query, allowed]);

  return { query, allowed, result: result?.listId === listId ? result : null };
};
