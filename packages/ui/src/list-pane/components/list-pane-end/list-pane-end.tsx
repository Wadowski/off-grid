// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../../../button/button.js";
import { Text } from "../../../text/text.js";
import { useRef } from "react";
import { listPaneEndStyle } from "./styles.js";
import type { ListPaneEndProps } from "./types.js";
import { useLoadMoreOnView } from "./use-load-more-on-view.js";

export const ListPaneEnd = ({
  hasMore,
  isLoadingMore,
  loadMoreFailed,
  onLoadMore,
  labels,
  testIds,
}: ListPaneEndProps) => {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const canObserve = typeof IntersectionObserver !== "undefined";
  useLoadMoreOnView(
    sentinelRef,
    canObserve && hasMore && !isLoadingMore && !loadMoreFailed,
    onLoadMore,
  );

  if (isLoadingMore) {
    return (
      <div role="status" style={listPaneEndStyle} data-testid={testIds.loadingMore}>
        <Text variant="caption" textId={labels.loadingMore} />
      </div>
    );
  }
  if (loadMoreFailed) {
    return (
      <div role="alert" style={listPaneEndStyle} data-testid={testIds.end}>
        <Text variant="error" textId={labels.loadMoreFailed} />
        <Button type="button" variant="secondary" onClick={onLoadMore} data-testid={testIds.retry}>
          <Text variant="action" textId={labels.retry} />
        </Button>
      </div>
    );
  }
  if (!hasMore) {
    return null;
  }
  if (!canObserve) {
    return (
      <div style={listPaneEndStyle} data-testid={testIds.end}>
        <Button type="button" variant="secondary" onClick={onLoadMore}>
          <Text variant="action" textId={labels.loadMore} />
        </Button>
      </div>
    );
  }
  return <div ref={sentinelRef} style={listPaneEndStyle} data-testid={testIds.end} />;
};
