// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { useRef } from "react";
import { notesListEndStyle } from "./styles.js";
import type { NotesListEndProps } from "./types.js";
import { useLoadMoreOnView } from "./use-load-more-on-view.js";

export const NotesListEnd = ({
  hasMore,
  isLoadingMore,
  loadMoreFailed,
  onLoadMore,
}: NotesListEndProps) => {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const canObserve = typeof IntersectionObserver !== "undefined";
  useLoadMoreOnView(
    sentinelRef,
    canObserve && hasMore && !isLoadingMore && !loadMoreFailed,
    onLoadMore,
  );

  if (isLoadingMore) {
    return (
      <div role="status" style={notesListEndStyle} data-testid="notes-list-loading-more">
        <Text variant="caption" textId="notes.list.loadingMore" />
      </div>
    );
  }
  if (loadMoreFailed) {
    return (
      <div role="alert" style={notesListEndStyle} data-testid="notes-list-end">
        <Text variant="error" textId="notes.list.loadMoreFailed" />
        <Button
          type="button"
          variant="secondary"
          onClick={onLoadMore}
          data-testid="notes-list-retry"
        >
          <Text variant="action" textId="notes.list.retry" />
        </Button>
      </div>
    );
  }
  if (!hasMore) {
    return null;
  }
  if (!canObserve) {
    return (
      <div style={notesListEndStyle} data-testid="notes-list-end">
        <Button type="button" variant="secondary" onClick={onLoadMore}>
          <Text variant="action" textId="notes.list.loadMore" />
        </Button>
      </div>
    );
  }
  return <div ref={sentinelRef} style={notesListEndStyle} data-testid="notes-list-end" />;
};
