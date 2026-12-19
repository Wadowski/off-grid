// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Avatar } from "../../../../../avatar/avatar.js";
import { Button } from "../../../../../button/button.js";
import { initialsOf } from "../../../../../initials/initials-of.js";
import { Skeleton } from "../../../../../skeleton/skeleton.js";
import { Text } from "../../../../../text/text.js";
import { shareTargetResultsStyle, shareTargetRetryStyle } from "./styles.js";
import type { ShareTargetResultsProps } from "../../../../types.js";

export const ShareTargetResults = ({
  labels,
  search,
  chosenUserId,
  onChoose,
}: ShareTargetResultsProps) => {
  if (search.status === "loading") {
    return <Skeleton variant="block" height="2.75rem" testId="share-results-skeleton" />;
  }
  if (search.status === "failed") {
    return (
      <div style={shareTargetRetryStyle}>
        <Text variant="error" textId={labels.searchFailed} />
        <Button type="button" variant="ghost" size="small" onClick={search.retry}>
          <Text variant="action" textId={labels.retry} />
        </Button>
      </div>
    );
  }
  if (search.targets.length === 0) {
    return <Text variant="caption" textId={labels.searchEmpty} />;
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
          <Text variant="error" textId={labels.searchFailed} />
          <Button type="button" variant="ghost" size="small" onClick={search.loadMore}>
            <Text variant="action" textId={labels.retry} />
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
          <Text variant="action" textId={labels.loadMore} />
        </Button>
      )}
    </div>
  );
};
