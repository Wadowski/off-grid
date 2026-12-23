// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const daySideEventStyle = (color: string): CSSProperties => ({
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[1],
  minWidth: 0,
  padding: `${tokens.space[2]} ${tokens.space[3]}`,
  borderLeft: `3px solid ${color}`,
  borderRadius: cssVar("radius-md"),
  background: cssVar("color-surface-low"),
  cursor: "pointer",
});
