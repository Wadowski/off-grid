// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Skeleton, SkeletonGroup, Text } from "@offgrid/ui";
import { LINK_EVENT_PICKER_SKELETON_ROWS } from "./constants.js";
import { linkEventPickerSkeletonStyle, linkEventPickerStatusStyle } from "./styles.js";
import type { LinkEventPickerStatusProps } from "./types.js";

export const LinkEventPickerStatus = ({ kind, onRetry }: LinkEventPickerStatusProps) => {
  if (kind === "loading") {
    return (
      <SkeletonGroup testId="link-event-picker-skeleton">
        <div style={linkEventPickerSkeletonStyle}>
          {Array.from({ length: LINK_EVENT_PICKER_SKELETON_ROWS }, (_, index) => (
            <Skeleton key={index} variant="block" height="3rem" />
          ))}
        </div>
      </SkeletonGroup>
    );
  }
  if (kind === "failed") {
    return (
      <div role="alert" style={linkEventPickerStatusStyle} data-testid="link-event-picker-failed">
        <Text variant="error" textId="files.links.picker.loadFailed" />
        <Button
          type="button"
          variant="secondary"
          data-testid="link-event-picker-retry"
          onClick={() => void onRetry()}
        >
          <Text variant="action" textId="files.links.picker.retry" />
        </Button>
      </div>
    );
  }
  return (
    <div style={linkEventPickerStatusStyle} data-testid={`link-event-picker-${kind}`}>
      <Text
        variant="body"
        textId={kind === "empty" ? "files.links.picker.empty" : "files.links.picker.emptySearch"}
      />
    </div>
  );
};
