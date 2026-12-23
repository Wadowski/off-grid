// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { findSuggestionMatch } from "./find-suggestion-match.js";
import type { SuggestionView, SuggestionViewInput } from "./types.js";

export const toSuggestionView = ({
  query,
  allowed,
  result,
  dismissed,
}: SuggestionViewInput): SuggestionView => {
  if (!allowed || dismissed) {
    return { view: { kind: "closed" }, current: false };
  }
  const current = result?.query === query;
  if (result === null || result.items.length === 0) {
    return { view: { kind: current ? "closed" : "loading" }, current };
  }
  return {
    view: {
      kind: "list",
      items: result.items.map((item) => ({
        key: item.text,
        label: item.text,
        match: findSuggestionMatch(item.text, query),
        useCount: item.useCount,
      })),
    },
    current,
  };
};
