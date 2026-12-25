// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListPane, ListPaneCardList } from "@offgrid/ui";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router-dom";
import { useDebouncedValue } from "../../../../files/use-debounced-value.js";
import { PHONE_CHROME_MEDIA_QUERY } from "../../../../constants.js";
import { LISTS_LIST_FILTER_DEBOUNCE_MS } from "../../../../lists/constants.js";
import { readListsSortPreference } from "../../../../lists/read-lists-sort-preference.js";
import { toListCardLabel } from "../../../../lists/to-list-card-label.js";
import { toListQuery } from "../../../../lists/to-list-query.js";
import { toListsPath } from "../../../../lists/to-lists-path.js";
import type { ListsOutletContext, ListsSortValue } from "../../../../lists/types.js";
import { useListsChanged } from "../../../../lists/use-lists-changed.js";
import { useListsList } from "../../../../lists/use-lists-list.js";
import { writeListsSortPreference } from "../../../../lists/write-lists-sort-preference.js";
import { useMediaQuery } from "../../../../media/use-media-query.js";
import { ListCreateControl } from "../list-create-control/list-create-control.js";
import { ListsListCard } from "./components/lists-list-card/lists-list-card.js";
import { ListsListEmpty } from "./components/lists-list-empty/lists-list-empty.js";
import { ListsListEnd } from "./components/lists-list-end/lists-list-end.js";
import { ListsListError } from "./components/lists-list-error/lists-list-error.js";
import { ListsListHeader } from "./components/lists-list-header/lists-list-header.js";
import { ListsListSkeleton } from "./components/lists-list-skeleton/lists-list-skeleton.js";
import type { ListsListPaneProps } from "./types.js";

export const ListsListPane = ({ selection, title }: ListsListPaneProps) => {
  const { t } = useTranslation();
  const { rail, families } = useOutletContext<ListsOutletContext>();
  const [filterInput, setFilterInput] = useState("");
  const filterText = useDebouncedValue(filterInput, LISTS_LIST_FILTER_DEBOUNCE_MS);
  const [sort, setSort] = useState<ListsSortValue>(readListsSortPreference);
  const isFiltering = filterInput.trim().length > 0;
  const request = useMemo(
    () => toListQuery(selection.view, filterText, sort),
    [selection.view, filterText, sort],
  );
  const list = useListsList(request);
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);

  useListsChanged(() => {
    void list.refreshQuietly();
    void rail.refresh();
  });

  const changeSort = (value: ListsSortValue) => {
    setSort(value);
    writeListsSortPreference(value);
  };

  const renderBody = () => {
    if (list.status === "loading") {
      return <ListsListSkeleton />;
    }
    if (list.status === "failed") {
      return <ListsListError onRetry={() => void list.refresh()} />;
    }
    if (list.items.length === 0) {
      return (
        <ListsListEmpty
          variant={isFiltering ? "noMatch" : "collection"}
          onClearFilter={() => setFilterInput("")}
        />
      );
    }
    return (
      <>
        <ListPaneCardList>
          {list.items.map((item) => (
            <ListsListCard
              key={item.id}
              item={item}
              label={toListCardLabel(item, families)}
              to={toListsPath({ view: selection.view, listId: item.id })}
              selected={item.id === selection.listId}
            />
          ))}
        </ListPaneCardList>
        <ListsListEnd
          hasMore={list.hasMore}
          isLoadingMore={list.isLoadingMore}
          loadMoreFailed={list.loadMoreFailed}
          onLoadMore={() => void list.loadMore()}
        />
      </>
    );
  };

  const createControl = (
    <ListCreateControl view={selection.view} phone={phone} count={list.total} families={families} />
  );

  return (
    <ListPane label={t("lists.list.label")} testId="lists-list-pane" frame="plain">
      {title}
      {phone ? null : createControl}
      <ListsListHeader
        filterValue={filterInput}
        onFilterChange={setFilterInput}
        sort={sort}
        onSortChange={changeSort}
        sortDisabled={isFiltering}
        count={list.status === "ready" ? list.total : null}
        countKind={isFiltering ? "results" : "items"}
      />
      {renderBody()}
      {phone ? createControl : null}
    </ListPane>
  );
};
