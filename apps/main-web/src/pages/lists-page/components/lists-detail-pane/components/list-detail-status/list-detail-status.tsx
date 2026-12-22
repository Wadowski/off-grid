// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EmptyState, ListPaneError, ListPaneSkeleton } from "@offgrid/ui";
import type { ListDetailStatusProps } from "./types.js";

const ITEMS_ERROR_LABELS = {
  message: "lists.items.loadFailed",
  retry: "lists.items.retry",
} as const;

const ITEMS_ERROR_TEST_IDS = { root: "list-items-error", retry: "list-items-retry" } as const;

export const ListDetailStatus = ({ status, onRetry }: ListDetailStatusProps) => {
  if (status === "loading") {
    return <ListPaneSkeleton testId="list-items-skeleton" count={3} />;
  }
  if (status === "failed") {
    return (
      <ListPaneError labels={ITEMS_ERROR_LABELS} testIds={ITEMS_ERROR_TEST_IDS} onRetry={onRetry} />
    );
  }
  return (
    <EmptyState
      testId="list-items-empty"
      titleTextId="lists.items.emptyTitle"
      hintTextId="lists.items.emptyHint"
      hintVariant="body"
      iconName="checklist"
      iconTone="plain"
    />
  );
};
