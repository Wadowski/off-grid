// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, SkeletonGroup, Skeleton, Text } from "@offgrid/ui";
import { listStatusStyle } from "./styles.js";
import type { ListStatusProps } from "./types.js";

const SKELETON_ROWS = [0, 1, 2, 3];

export const ListStatus = (props: ListStatusProps) => {
  if (props.kind === "loading") {
    return (
      <div style={listStatusStyle} aria-busy="true" data-testid="folder-list-skeleton">
        <SkeletonGroup>
          {SKELETON_ROWS.map((row) => (
            <Skeleton key={row} variant="block" width="100%" height="4rem" />
          ))}
        </SkeletonGroup>
      </div>
    );
  }
  if (props.kind === "failed") {
    return (
      <div style={listStatusStyle} role="alert" data-testid="folder-list-error">
        <Text variant="error" textId="notes.mobile.loadFailed" />
        <Button variant="secondary" onClick={props.onRetry} data-testid="folder-list-retry">
          <Text variant="action" textId="notes.rail.retry" />
        </Button>
      </div>
    );
  }
  return (
    <div style={listStatusStyle} data-testid="folder-list-empty">
      <Text
        variant="caption"
        textId={props.kind === "empty" ? props.emptyTextId : "notes.list.empty"}
      />
    </div>
  );
};
