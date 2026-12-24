// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const daySidePanelStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[5],
  flexShrink: 0,
  width: "14rem",
  boxSizing: "border-box",
  padding: tokens.space[4],
  overflowY: "auto",
  borderLeft: `1px solid ${cssVar("color-line")}`,
};

export const daySideSectionStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[2],
};
