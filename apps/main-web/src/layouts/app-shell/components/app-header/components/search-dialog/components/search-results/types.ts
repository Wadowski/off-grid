// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  SearchGroup,
  SearchResultItem,
  SearchSourceId,
  SearchTab,
} from "../../../../../../../../global-search/types.js";

export type SearchResultsProps = {
  readonly listboxId: string;
  readonly groups: readonly SearchGroup[];
  readonly tab: SearchTab;
  readonly highlightedKey: string | null;
  readonly onOpen: (item: SearchResultItem) => void;
  readonly onShowAll: (sourceId: SearchSourceId) => void;
  readonly onRetry: (sourceId: SearchSourceId) => void;
};
