// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, MaterialIcon, Text } from "@offgrid/ui";
import { coverNoticeStyle } from "./styles.js";

export const CoverNotice = () => (
  <p style={coverNoticeStyle} data-testid="meal-cover-notice">
    <MaterialIcon name="visibility" size="18px" color={cssVar("color-warn")} />
    <Text variant="caption" textId="food.coverPhoto.notice" />
  </p>
);
