// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Skeleton, SkeletonGroup, Text } from "@offgrid/ui";
import { LINK_FILE_PICKER_SKELETON_ROWS, LINK_FILE_PICKER_STATUS_TEXT_IDS } from "./constants.js";
import { linkFilePickerSkeletonStyle, linkFilePickerStatusStyle } from "./styles.js";
import type { LinkFilePickerStatusProps } from "./types.js";

export const LinkFilePickerStatus = ({ kind, onRetry }: LinkFilePickerStatusProps) => {
  if (kind === "loading") {
    return (
      <SkeletonGroup testId="link-file-picker-skeleton">
        <div style={linkFilePickerSkeletonStyle}>
          {Array.from({ length: LINK_FILE_PICKER_SKELETON_ROWS }, (_, index) => (
            <Skeleton key={index} variant="block" height="3rem" />
          ))}
        </div>
      </SkeletonGroup>
    );
  }
  if (kind === "failed") {
    return (
      <div role="alert" style={linkFilePickerStatusStyle} data-testid="link-file-picker-failed">
        <Text variant="error" textId="calendar.eventDetails.links.filePicker.loadFailed" />
        <Button
          type="button"
          variant="secondary"
          data-testid="link-file-picker-retry"
          onClick={() => void onRetry()}
        >
          <Text variant="action" textId="calendar.eventDetails.links.filePicker.retry" />
        </Button>
      </div>
    );
  }
  return (
    <div style={linkFilePickerStatusStyle} data-testid={`link-file-picker-${kind}`}>
      <Text variant="body" textId={LINK_FILE_PICKER_STATUS_TEXT_IDS[kind]} />
    </div>
  );
};
