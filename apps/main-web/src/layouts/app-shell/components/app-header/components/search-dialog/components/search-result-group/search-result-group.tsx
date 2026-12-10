// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { SearchCountLabelText } from "../../../../../../../../global-search/search-count-label.js";
import { countLabel } from "../../../../../../../../global-search/count-label.js";
import { itemsForTab } from "../../../../../../../../global-search/items-for-tab.js";
import { SEARCH_GROUP_LIMIT } from "../../../../../../../../global-search/constants.js";
import { optionIdOf } from "../../option-id-of.js";
import { SearchGroupError } from "../search-group-error/search-group-error.js";
import { SearchGroupSkeleton } from "../search-group-skeleton/search-group-skeleton.js";
import { SearchResultRow } from "../search-result-row/search-result-row.js";
import { searchResultGroupHeadingStyle, searchResultGroupStyle } from "./styles.js";
import type { SearchResultGroupProps } from "./types.js";

export const SearchResultGroup = ({
  group,
  tab,
  listboxId,
  highlightedKey,
  onOpen,
  onShowAll,
  onRetry,
}: SearchResultGroupProps) => {
  const headingId = `${listboxId}-group-${group.sourceId}`;
  const rows = itemsForTab(group, tab);
  const offersShowAll = tab === "all" && (group.items.length > SEARCH_GROUP_LIMIT || group.hasMore);

  return (
    <div
      role="group"
      aria-labelledby={headingId}
      style={searchResultGroupStyle}
      data-testid={`search-group-${group.sourceId}`}
    >
      <div style={searchResultGroupHeadingStyle}>
        <Text variant="label" element="span" id={headingId} textId={group.labelTextId} />
        {group.status === "ready" ? <SearchCountLabelText count={countLabel(group)} /> : null}
        {offersShowAll ? (
          <Button variant="ghost" size="small" onClick={() => onShowAll(group.sourceId)}>
            <Text variant="action" element="span" textId="shell.search.showAll" />
          </Button>
        ) : null}
      </div>
      {group.status === "loading" ? <SearchGroupSkeleton /> : null}
      {group.status === "error" ? (
        <SearchGroupError sourceId={group.sourceId} onRetry={() => onRetry(group.sourceId)} />
      ) : null}
      {group.status === "ready" && rows.length > 0 ? (
        <div role="listbox" aria-labelledby={headingId} style={searchResultGroupStyle}>
          {rows.map((item) => (
            <SearchResultRow
              key={item.key}
              id={optionIdOf(listboxId, item.key)}
              item={item}
              highlighted={item.key === highlightedKey}
              onOpen={onOpen}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
};
