// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const noticeStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  gap: tokens.space[2],
  padding: `${tokens.space[2]} ${tokens.space[8]}`,
  borderRadius: cssVar("radius-md"),
  background: cssVar("color-surface-low"),
};
