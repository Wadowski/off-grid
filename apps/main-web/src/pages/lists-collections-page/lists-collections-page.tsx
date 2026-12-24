// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  EmptyState,
  FoldersError,
  FoldersHeader,
  FoldersSkeleton,
  Text,
  foldersHeaderCountStyle,
  foldersHeaderTitleStyle,
} from "@offgrid/ui";
import { useOutletContext } from "react-router-dom";
import { LISTS_DEFAULT_VIEW } from "../../lists/constants.js";
import type { ListsOutletContext } from "../../lists/types.js";
import { NewListBar } from "../lists-page/components/new-list-bar/new-list-bar.js";
import { CollectionsRows } from "./components/collections-rows/collections-rows.js";
import { listsCollectionsPageStyle } from "./styles.js";

export const ListsCollectionsPage = () => {
  const { rail, families, shared } = useOutletContext<ListsOutletContext>();
  const collectionCount = 4 + families.length;

  const renderBody = () => {
    if (rail.status === "loading") {
      return <FoldersSkeleton testId="lists-collections-skeleton" />;
    }
    if (rail.status === "failed") {
      return (
        <FoldersError
          message={<Text variant="error" textId="lists.mobile.collectionsLoadFailed" />}
          retryLabel={<Text variant="action" textId="lists.list.retry" />}
          onRetry={() => void rail.retry()}
          testId="lists-collections-error"
          retryTestId="lists-collections-retry"
        />
      );
    }
    return (
      <>
        <CollectionsRows counts={rail.counts} families={families} shared={shared} />
        {rail.counts.all === 0 ? (
          <EmptyState
            testId="lists-collections-empty"
            titleTextId="lists.mobile.collectionsEmpty"
            hintTextId="lists.mobile.collectionsEmptyHint"
            hintVariant="body"
            iconName="checklist"
            role="status"
          />
        ) : null}
      </>
    );
  };

  return (
    <section style={listsCollectionsPageStyle} data-testid="lists-collections-page">
      <FoldersHeader
        title={
          <Text
            variant="heading"
            textId="lists.mobile.collectionsTitle"
            style={foldersHeaderTitleStyle}
          />
        }
        caption={
          <Text
            variant="caption"
            textId="lists.mobile.collectionsCount"
            values={{ count: collectionCount }}
            style={foldersHeaderCountStyle}
          />
        }
      />
      {renderBody()}
      <NewListBar view={LISTS_DEFAULT_VIEW} count={rail.counts.all} />
    </section>
  );
};
