// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const coverNoticeStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  gap: tokens.space[2],
  margin: 0,
  padding: tokens.space[3],
  borderRadius: cssVar("radius-md"),
  border: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface-low"),
  color: cssVar("color-fg"),
};
