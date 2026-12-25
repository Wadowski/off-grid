// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import { noticeStyle } from "./styles.js";
import type { FamilyNoticeProps } from "./types.js";

export const FamilyNotice = ({ status, access, onRetry }: FamilyNoticeProps) => {
  if (status === "failed") {
    return (
      <div role="status" style={noticeStyle}>
        <Text variant="status" element="span" textId="food.planner.membersFailed" />
        <Button
          variant="secondary"
          size="small"
          onClick={onRetry}
          data-testid="planner-members-retry"
        >
          <Text variant="action" element="span" textId="food.planner.retry" />
        </Button>
      </div>
    );
  }
  return access === "view" ? (
    <div role="status" style={noticeStyle}>
      <MaterialIcon name="visibility" size="1.125rem" color="currentColor" />
      <Text variant="status" element="span" textId="food.planner.viewOnly" />
    </div>
  ) : null;
};
