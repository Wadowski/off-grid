// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const dayViewStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: tokens.space[8],
};

export const daySummaryStyle: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  gap: tokens.space[2],
  padding: `${tokens.space[2]} ${tokens.space[8]}`,
  borderRadius: cssVar("radius-md"),
  background: cssVar("color-surface-low"),
  color: cssVar("color-muted"),
};

export const daySummaryTotalStyle: CSSProperties = {
  fontFamily: tokens.font.family.mono,
};
