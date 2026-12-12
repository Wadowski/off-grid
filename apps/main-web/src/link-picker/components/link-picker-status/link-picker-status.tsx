// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Skeleton, SkeletonGroup, Text } from "@offgrid/ui";
import { LINK_PICKER_SKELETON_ROWS } from "../../constants.js";
import type { LinkPickerStatusProps } from "../../types.js";
import { linkPickerSkeletonStyle, linkPickerStatusStyle } from "./styles.js";

export const LinkPickerStatus = (props: LinkPickerStatusProps) => {
  if (props.kind === "loading") {
    return (
      <SkeletonGroup testId="link-picker-skeleton">
        <div style={linkPickerSkeletonStyle}>
          {Array.from({ length: LINK_PICKER_SKELETON_ROWS }, (_, index) => (
            <Skeleton key={index} variant="block" height="3rem" />
          ))}
        </div>
      </SkeletonGroup>
    );
  }
  if (props.kind === "failed") {
    return (
      <div role="alert" style={linkPickerStatusStyle} data-testid="link-picker-failed">
        <Text variant="error" textId={props.textId} />
        <Button
          type="button"
          variant="secondary"
          data-testid="link-picker-retry"
          onClick={() => void props.onRetry()}
        >
          <Text variant="action" textId="linkPicker.retry" />
        </Button>
      </div>
    );
  }
  return (
    <div style={linkPickerStatusStyle} data-testid={props.testId}>
      <Text variant="body" textId={props.textId} />
    </div>
  );
};
