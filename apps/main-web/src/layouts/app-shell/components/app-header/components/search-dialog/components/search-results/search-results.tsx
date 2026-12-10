// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { visibleGroupsForTab } from "../../../../../../../../global-search/visible-groups-for-tab.js";
import { SearchResultGroup } from "../search-result-group/search-result-group.js";
import { searchResultsStyle } from "./styles.js";
import type { SearchResultsProps } from "./types.js";

export const SearchResults = ({
  listboxId,
  groups,
  tab,
  highlightedKey,
  onOpen,
  onShowAll,
  onRetry,
}: SearchResultsProps) => {
  const shownGroups = visibleGroupsForTab(groups, tab).filter(
    (group) => group.status !== "ready" || group.items.length > 0,
  );
  return (
    <div
      id={listboxId}
      role="tabpanel"
      aria-labelledby={`${listboxId}-tab-${tab}`}
      style={searchResultsStyle}
      data-testid="search-results"
    >
      {shownGroups.map((group) => (
        <SearchResultGroup
          key={group.sourceId}
          group={group}
          tab={tab}
          listboxId={listboxId}
          highlightedKey={highlightedKey}
          onOpen={onOpen}
          onShowAll={onShowAll}
          onRetry={onRetry}
        />
      ))}
    </div>
  );
};
