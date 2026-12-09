// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const conflictNoticeStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: tokens.space[3],
  padding: tokens.space[3],
  borderRadius: cssVar("radius-md"),
  border: `1px solid ${cssVar("color-danger")}`,
  background: cssVar("color-surface-low"),
};

export const conflictTextStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  flex: "1 1 14rem",
  minWidth: 0,
};

export const conflictActionsStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: tokens.space[2],
};
