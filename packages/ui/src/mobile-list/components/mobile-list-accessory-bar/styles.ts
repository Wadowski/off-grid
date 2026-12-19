// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../../css-var.js";
import { tokens } from "../../../tokens.js";
import type { CSSProperties } from "react";

export const mobileListAccessoryBarStyle = (bottomOffset: string): CSSProperties => ({
  position: "sticky",
  bottom: `calc(${bottomOffset} + env(safe-area-inset-bottom))`,
  marginTop: "auto",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[3],
  padding: tokens.space[3],
  background: cssVar("color-surface"),
  borderTop: `1px solid ${cssVar("color-line")}`,
});
