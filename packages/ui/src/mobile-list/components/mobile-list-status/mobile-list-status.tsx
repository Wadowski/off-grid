// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../../../button/button.js";
import { Skeleton } from "../../../skeleton/skeleton.js";
import { SkeletonGroup } from "../../../skeleton-group/skeleton-group.js";
import { Text } from "../../../text/text.js";
import { mobileListStatusStyle } from "./styles.js";
import type { MobileListStatusProps } from "./types.js";

const SKELETON_ROWS = [0, 1, 2, 3];

export const MobileListStatus = ({ labels, testIds, state }: MobileListStatusProps) => {
  if (state.kind === "loading") {
    return (
      <div style={mobileListStatusStyle} aria-busy="true" data-testid={testIds.skeleton}>
        <SkeletonGroup>
          {SKELETON_ROWS.map((row) => (
            <Skeleton key={row} variant="block" width="100%" height="4rem" />
          ))}
        </SkeletonGroup>
      </div>
    );
  }
  if (state.kind === "failed") {
    return (
      <div style={mobileListStatusStyle} role="alert" data-testid={testIds.error}>
        <Text variant="error" textId={labels.loadFailed} />
        <Button variant="secondary" onClick={state.onRetry} data-testid={testIds.retry}>
          <Text variant="action" textId={labels.retry} />
        </Button>
      </div>
    );
  }
  return (
    <div style={mobileListStatusStyle} data-testid={testIds.empty}>
      <Text variant="caption" textId={state.emptyTextId} />
    </div>
  );
};
