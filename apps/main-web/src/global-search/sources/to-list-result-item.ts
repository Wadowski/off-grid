// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListSearchResult, SearchResultItem } from "../types.js";

export const toListResultItem = (hit: ListSearchResult): SearchResultItem =>
  hit.kind === "list"
    ? {
        sourceId: "lists",
        key: `lists:list:${hit.listId}`,
        title: hit.title,
        subtitle: { kind: "listType", listType: hit.listType },
        iconKind: "list",
        target: { kind: "list", listId: hit.listId },
      }
    : {
        sourceId: "lists",
        key: `lists:item:${hit.itemId}`,
        title: hit.text,
        subtitle: { kind: "inList", listTitle: hit.listTitle, listType: hit.listType },
        iconKind: "list",
        target: { kind: "list", listId: hit.listId },
      };
