// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListPane, Text, TrashListBody } from "@offgrid/ui";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router-dom";
import { toListQuery } from "../../../../lists/to-list-query.js";
import type { ListsOutletContext } from "../../../../lists/types.js";
import { useListsChanged } from "../../../../lists/use-lists-changed.js";
import { useListsList } from "../../../../lists/use-lists-list.js";
import { useRestoreList } from "../../../../lists/use-restore-list.js";
import { toShortDate } from "../../../../notes/to-short-date.js";
import { ListsListEmpty } from "../lists-list-pane/components/lists-list-empty/lists-list-empty.js";
import { ListsListEnd } from "../lists-list-pane/components/lists-list-end/lists-list-end.js";
import { ListsListError } from "../lists-list-pane/components/lists-list-error/lists-list-error.js";
import { ListsListSkeleton } from "../lists-list-pane/components/lists-list-skeleton/lists-list-skeleton.js";
import { LISTS_TRASH_ROW_LABELS, LISTS_TRASH_ROW_TEST_IDS } from "./constants.js";
import type { ListsTrashListProps } from "./types.js";

export const ListsTrashList = ({ showTitle = true }: ListsTrashListProps) => {
  const { t, i18n } = useTranslation();
  const { rail } = useOutletContext<ListsOutletContext>();
  const request = useMemo(() => toListQuery("trash", "", "updated"), []);
  const trash = useListsList(request);
  const action = useRestoreList();

  useListsChanged(() => {
    void trash.refreshQuietly();
    void rail.refresh();
  });

  const renderBody = () => {
    if (trash.status === "loading") {
      return <ListsListSkeleton />;
    }
    if (trash.status === "failed") {
      return <ListsListError onRetry={() => void trash.refresh()} />;
    }
    if (trash.items.length === 0) {
      return <ListsListEmpty variant="trash" />;
    }
    return (
      <>
        <TrashListBody
          labels={LISTS_TRASH_ROW_LABELS}
          testIds={LISTS_TRASH_ROW_TEST_IDS}
          items={trash.items.map((list) => ({
            id: list.id,
            title: list.title,
            deletedLabel: toShortDate(list.deletedAt ?? list.updatedAt, i18n.language),
          }))}
          busy={action.status === "saving"}
          onRestore={(id) => void action.restore(id)}
        />
        <ListsListEnd
          hasMore={trash.hasMore}
          isLoadingMore={trash.isLoadingMore}
          loadMoreFailed={trash.loadMoreFailed}
          onLoadMore={() => void trash.loadMore()}
        />
      </>
    );
  };

  return (
    <ListPane label={t("lists.list.label")} testId="lists-trash-list" frame="plain">
      {showTitle ? <Text variant="subheading" textId="lists.rail.trash" /> : null}
      {renderBody()}
    </ListPane>
  );
};
