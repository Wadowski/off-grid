// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import type { KeyboardEvent } from "react";
import { SEARCH_TAB_TEXT_IDS } from "../../../../../../../../global-search/constants.js";
import { nextTabIndex } from "../../../../../../../../global-search/next-tab-index.js";
import type { SearchTab } from "../../../../../../../../global-search/types.js";
import { searchTabStyle, searchTabsStyle } from "./styles.js";
import type { SearchTabsProps } from "./types.js";

export const SearchTabs = ({
  idPrefix,
  tabs,
  selectedTab,
  countsByTab,
  onSelectTab,
}: SearchTabsProps) => {
  const tabId = (tab: SearchTab) => `${idPrefix}-tab-${tab}`;
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
      return;
    }
    event.preventDefault();
    const currentIndex = tabs.indexOf(selectedTab);
    const nextTab = tabs[nextTabIndex(tabs.length, currentIndex, event.key)];
    if (nextTab !== undefined) {
      onSelectTab(nextTab);
      document.getElementById(tabId(nextTab))?.focus();
    }
  };

  return (
    <div role="tablist" style={searchTabsStyle} onKeyDown={handleKeyDown} data-testid="search-tabs">
      {tabs.map((tab) => {
        const selected = tab === selectedTab;
        const count = countsByTab[tab];
        return (
          <button
            key={tab}
            id={tabId(tab)}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            className="og-focusable"
            style={searchTabStyle(selected)}
            data-testid={`search-tab-${tab}`}
            onClick={() => onSelectTab(tab)}
          >
            <Text variant="label" element="span" textId={SEARCH_TAB_TEXT_IDS[tab]} />
            {count === undefined ? null : (
              <Text
                variant="caption"
                element="span"
                textId={count.atLeast ? "shell.search.countAtLeast" : "shell.search.countExact"}
                values={{ count: count.count }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
};
