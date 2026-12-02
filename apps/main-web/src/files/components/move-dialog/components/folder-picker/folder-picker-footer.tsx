// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { useMinimumSkeletonTime } from "../../../../../async-resource/use-minimum-skeleton-time.js";
import { MoveFoldersSkeleton } from "./components/move-folders-skeleton/move-folders-skeleton.js";
import { folderPickerFooterStyle } from "./styles.js";
import type { FolderPickerFooterProps } from "./types.js";

export const FolderPickerFooter = ({
  nodeId,
  state,
  onRetry,
  onLoadMore,
}: FolderPickerFooterProps) => {
  const isInitialLoad = state === undefined || (state.status === "loading" && !state.isLoadingMore);
  const shownLoad = useMinimumSkeletonTime(isInitialLoad ? "loading" : "settled");
  if (shownLoad === "loading") {
    return <MoveFoldersSkeleton />;
  }
  if (state === undefined) {
    return null;
  }
  if (state.status === "failed") {
    return (
      <div style={folderPickerFooterStyle}>
        <Text variant="error" textId="files.move.loadFailed" />
        <Button
          type="button"
          variant="ghost"
          size="small"
          onClick={onRetry}
          data-testid={`move-dialog-retry-${nodeId}`}
        >
          <Text variant="action" textId="files.move.retry" />
        </Button>
      </div>
    );
  }
  if (state.nextCursor !== null) {
    return (
      <div style={folderPickerFooterStyle}>
        <Button
          type="button"
          variant="ghost"
          size="small"
          disabled={state.isLoadingMore}
          onClick={onLoadMore}
          data-testid={`move-dialog-load-more-${nodeId}`}
        >
          <Text variant="action" textId="files.move.loadMore" />
        </Button>
      </div>
    );
  }
  if (state.folders.length === 0) {
    return (
      <div style={folderPickerFooterStyle}>
        <Text variant="caption" textId="files.move.emptyFolder" />
      </div>
    );
  }
  return null;
};
