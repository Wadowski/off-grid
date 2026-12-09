// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const checklistProgressTileSize = "1.25rem";

export const checklistProgressPillStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
  padding: tokens.space[2],
  borderRadius: tokens.radius.md,
  background: cssVar("color-surface-low"),
};

export const checklistProgressBodyStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  flex: 1,
  minWidth: 0,
};

export const checklistProgressRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
};
