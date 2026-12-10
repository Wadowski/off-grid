// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Avatar, Button, Skeleton, Text } from "@offgrid/ui";
import { initialsOf } from "../../../../../../../../../../session/initials-of.js";
import { shareTargetResultsStyle, shareTargetRetryStyle } from "./styles.js";
import type { ShareTargetResultsProps } from "./types.js";

export const ShareTargetResults = ({ search, chosenUserId, onChoose }: ShareTargetResultsProps) => {
  if (search.status === "loading") {
    return <Skeleton variant="block" height="2.75rem" testId="share-results-skeleton" />;
  }
  if (search.status === "failed") {
    return (
      <div style={shareTargetRetryStyle}>
        <Text variant="error" textId="notes.share.searchFailed" />
        <Button type="button" variant="ghost" size="small" onClick={search.retry}>
          <Text variant="action" textId="notes.share.retry" />
        </Button>
      </div>
    );
  }
  if (search.targets.length === 0) {
    return <Text variant="caption" textId="notes.share.searchEmpty" />;
  }
  return (
    <div style={shareTargetResultsStyle} data-testid="share-target-results">
      {search.targets.map((target) => (
        <Button
          key={target.userId}
          type="button"
          variant={chosenUserId === target.userId ? "primary" : "ghost"}
          align="start"
          fullWidth
          aria-pressed={chosenUserId === target.userId}
          data-testid="share-target-option"
          data-user-id={target.userId}
          onClick={() => onChoose(target)}
        >
          <Avatar initials={initialsOf(target.displayName)} size="1.75rem" />
          <Text variant="body" value={target.displayName} />
        </Button>
      ))}
      {search.loadMoreFailed ? (
        <div style={shareTargetRetryStyle}>
          <Text variant="error" textId="notes.share.searchFailed" />
          <Button type="button" variant="ghost" size="small" onClick={search.loadMore}>
            <Text variant="action" textId="notes.share.retry" />
          </Button>
        </div>
      ) : search.nextCursor === null ? null : (
        <Button
          type="button"
          variant="ghost"
          size="small"
          disabled={search.loadingMore}
          onClick={search.loadMore}
        >
          <Text variant="action" textId="notes.share.loadMore" />
        </Button>
      )}
    </div>
  );
};
