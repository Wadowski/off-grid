// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Dialog, Text, VisuallyHidden } from "@offgrid/ui";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useOpenEventRoute } from "../../../../../../calendar-events/use-open-event-route.js";
import { countsByTab } from "../../../../../../global-search/counts-by-tab.js";
import { displayGroups } from "../../../../../../global-search/display-groups.js";
import { findSource } from "../../../../../../global-search/find-source.js";
import { flattenVisibleItems } from "../../../../../../global-search/flatten-visible-items.js";
import { isSearchEmpty } from "../../../../../../global-search/is-search-empty.js";
import { liveAnnouncement } from "../../../../../../global-search/live-announcement.js";
import { normalizeSearchQuery } from "../../../../../../global-search/normalize-search-query.js";
import { SEARCH_SOURCES } from "../../../../../../global-search/search-sources.js";
import { tabsOfSources } from "../../../../../../global-search/tabs-of-sources.js";
import { useGlobalSearch } from "../../../../../../global-search/use-global-search.js";
import type {
  SearchNavigation,
  SearchResultItem,
  SearchSourceId,
  SearchTab,
} from "../../../../../../global-search/types.js";
import { SearchDialogHint } from "./components/search-dialog-hint/search-dialog-hint.js";
import { SearchDialogInput } from "./components/search-dialog-input/search-dialog-input.js";
import { SearchEmptyState } from "./components/search-empty-state/search-empty-state.js";
import { SearchLiveRegion } from "./components/search-live-region/search-live-region.js";
import { SearchResults } from "./components/search-results/search-results.js";
import { SearchTabs } from "./components/search-tabs/search-tabs.js";
import { SEARCH_DIALOG_TITLE_ID } from "./constants.js";
import { optionIdOf } from "./option-id-of.js";
import { searchDialogBodyClassName, searchDialogClassName } from "./styles.js";
import type { SearchDialogProps } from "./types.js";
import { useSearchHighlight } from "./use-search-highlight.js";

export const SearchDialog = ({ onClose }: SearchDialogProps) => {
  const [query, setQuery] = useState("");
  const [selectedTab, setSelectedTab] = useState<SearchTab>("all");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listboxId = useId();
  const openEvent = useOpenEventRoute();
  const navigate = useNavigate();
  const hasQuery = normalizeSearchQuery(query) !== "";
  const { states, isPending, retry } = useGlobalSearch(query);
  const groups = useMemo(
    () => displayGroups(SEARCH_SOURCES, states, isPending),
    [states, isPending],
  );
  const rows = useMemo(() => flattenVisibleItems(groups, selectedTab), [groups, selectedTab]);
  const { highlightedItem, moveHighlight } = useSearchHighlight(rows);
  const tabs = tabsOfSources(SEARCH_SOURCES);
  const activeOptionId =
    highlightedItem === null || !hasQuery ? undefined : optionIdOf(listboxId, highlightedItem.key);

  useEffect(() => {
    if (activeOptionId !== undefined) {
      document.getElementById(activeOptionId)?.scrollIntoView?.({ block: "nearest" });
    }
  }, [activeOptionId]);

  const closeDialog = () => dialogRef.current?.close();
  const navigation: SearchNavigation = {
    openEvent,
    navigateTo: (path) => navigate(path),
  };
  const openItem = (item: SearchResultItem) => {
    closeDialog();
    findSource(SEARCH_SOURCES, item.sourceId)?.open(item, navigation);
  };
  const showAllOf = (sourceId: SearchSourceId) => setSelectedTab(sourceId);
  const retrySource = (sourceId: SearchSourceId) => retry(sourceId);
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!hasQuery) {
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      moveHighlight(event.key === "ArrowDown" ? 1 : -1);
    }
    if (event.key === "Enter" && highlightedItem !== null) {
      event.preventDefault();
      openItem(highlightedItem);
    }
  };
  const selectTab = (tab: SearchTab) => setSelectedTab(tab);

  return (
    <Dialog
      labelledBy={SEARCH_DIALOG_TITLE_ID}
      onClose={onClose}
      dialogRef={dialogRef}
      placement="sheet"
      fullHeight
      dismissOnBackdropClick
      className={searchDialogClassName}
      testId="search-dialog"
    >
      <VisuallyHidden>
        <span id={SEARCH_DIALOG_TITLE_ID}>
          <Text variant="label" textId="shell.search.title" />
        </span>
      </VisuallyHidden>
      <SearchDialogInput
        query={query}
        onQueryChange={setQuery}
        onClose={closeDialog}
        listboxId={hasQuery ? listboxId : undefined}
        activeOptionId={activeOptionId}
        onKeyDown={handleKeyDown}
      />
      <div className={searchDialogBodyClassName}>
        {hasQuery ? (
          <>
            <SearchTabs
              idPrefix={listboxId}
              tabs={tabs}
              selectedTab={selectedTab}
              countsByTab={countsByTab(groups)}
              onSelectTab={selectTab}
            />
            <SearchResults
              listboxId={listboxId}
              groups={groups}
              tab={selectedTab}
              highlightedKey={highlightedItem?.key ?? null}
              onOpen={openItem}
              onShowAll={showAllOf}
              onRetry={retrySource}
            />
            {isSearchEmpty(groups, isPending) ? <SearchEmptyState /> : null}
            <SearchLiveRegion announcement={liveAnnouncement(groups, isPending, hasQuery)} />
          </>
        ) : (
          <SearchDialogHint />
        )}
      </div>
    </Dialog>
  );
};
