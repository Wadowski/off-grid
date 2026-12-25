// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { noticeStyle } from "./styles.js";
import type { MembersFailedProps } from "./types.js";

export const MembersFailed = ({ role, retryTestId, onRetry }: MembersFailedProps) => (
  <div role={role} style={noticeStyle}>
    <Text variant="status" element="span" textId="food.planner.membersFailed" />
    <Button variant="secondary" size="small" onClick={onRetry} data-testid={retryTestId}>
      <Text variant="action" element="span" textId="food.planner.retry" />
    </Button>
  </div>
);
