// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const formattingToolbarStyle: CSSProperties = {
  position: "sticky",
  bottom: tokens.space[3],
  justifySelf: "center",
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: tokens.space[1],
  maxWidth: "100%",
  padding: tokens.space[1],
  borderRadius: cssVar("radius-full"),
  border: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface-high"),
  boxShadow: cssVar("elevation-2"),
};

export const toolbarDividerStyle: CSSProperties = {
  width: "1px",
  height: "1.25rem",
  background: cssVar("color-line"),
};
