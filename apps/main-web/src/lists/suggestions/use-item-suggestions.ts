// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listItemSuggestionListQuerySchema } from "@offgrid/contracts";
import { useEffect, useRef, useState } from "react";
import { webListsClient } from "../../api/web-api-client.js";
import { useDebouncedValue } from "../../files/use-debounced-value.js";
import { LIST_ITEM_SUGGESTION_DEBOUNCE_MS, LIST_ITEM_SUGGESTION_LIMIT } from "./constants.js";
import type { ItemSuggestionResult, ItemSuggestionState } from "./types.js";

export const useItemSuggestions = (listId: string, text: string): ItemSuggestionState => {
  const query = text.trim();
  const allowed = listItemSuggestionListQuerySchema.safeParse({ q: query }).success;
  const settled = useDebouncedValue(query, LIST_ITEM_SUGGESTION_DEBOUNCE_MS) === query;
  const [result, setResult] = useState<ItemSuggestionResult | null>(null);
  const requestRef = useRef(0);

  useEffect(() => {
    requestRef.current += 1;
    const requestId = requestRef.current;
    if (!allowed) {
      setResult(null);
    }
    if (!allowed || !settled) {
      return undefined;
    }
    const answer = (items: ItemSuggestionResult["items"]): void => {
      if (requestId === requestRef.current) {
        setResult({ query, items });
      }
    };
    webListsClient
      .listItemSuggestions(listId, { q: query, limit: LIST_ITEM_SUGGESTION_LIMIT })
      .then(
        (page) => answer(page.items),
        () => answer([]),
      );
    return () => {
      requestRef.current += 1;
    };
  }, [listId, query, allowed, settled]);

  return { query, allowed, result };
};
