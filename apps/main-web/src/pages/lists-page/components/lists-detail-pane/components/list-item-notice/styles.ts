// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const listItemNoticeStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
  padding: tokens.space[2],
  borderRadius: tokens.radius.md,
  border: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface-high"),
};
