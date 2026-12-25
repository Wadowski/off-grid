// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon, Text } from "@offgrid/ui";
import { MembersFailed } from "../members-failed/members-failed.js";
import { noticeStyle } from "../members-failed/styles.js";
import type { FamilyNoticeProps } from "./types.js";

export const FamilyNotice = ({ status, access, onRetry }: FamilyNoticeProps) => {
  if (status === "failed") {
    return (
      <MembersFailed role="status" retryTestId="planner-notice-members-retry" onRetry={onRetry} />
    );
  }
  return access === "view" ? (
    <div role="status" style={noticeStyle}>
      <MaterialIcon name="visibility" size="1.125rem" color="currentColor" />
      <Text variant="status" element="span" textId="food.planner.viewOnly" />
    </div>
  ) : null;
};
