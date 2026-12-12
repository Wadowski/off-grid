// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import type { LinkPickerLoadMoreProps } from "./types.js";

export const LinkPickerLoadMore = ({
  hasMore,
  isLoadingMore,
  loadMoreFailed,
  loadFailedTextId,
  loadMore,
}: LinkPickerLoadMoreProps) => (
  <>
    {loadMoreFailed ? (
      <div role="alert" data-testid="link-picker-load-more-failed">
        <Text variant="error" textId={loadFailedTextId} />
      </div>
    ) : null}
    {hasMore ? (
      <Button
        type="button"
        variant="secondary"
        disabled={isLoadingMore}
        data-testid="link-picker-load-more"
        onClick={() => void loadMore()}
      >
        <Text
          variant="action"
          textId={loadMoreFailed ? "linkPicker.retry" : "linkPicker.loadMore"}
        />
      </Button>
    ) : null}
  </>
);
