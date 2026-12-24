// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import { HEADER_HEIGHT } from "../../../../../../layouts/app-shell/constants.js";

export const formattingToolbarStyle: CSSProperties = {
  position: "sticky",
  top: HEADER_HEIGHT,
  zIndex: 10,
  display: "flex",
  flexWrap: "nowrap",
  alignItems: "center",
  gap: tokens.space[1],
  minWidth: 0,
  maxWidth: "100%",
  overflowX: "auto",
  padding: `${tokens.space[1]} 0`,
  borderBottom: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface"),
};

export const formattingToolbarDockedStyle = (dockedBottom: string): CSSProperties => ({
  position: "fixed",
  right: 0,
  bottom: dockedBottom,
  left: 0,
  zIndex: 30,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-around",
  gap: tokens.space[1],
  boxSizing: "border-box",
  width: "100%",
  padding: `${tokens.space[1]} ${tokens.space[2]}`,
  borderTop: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface-high"),
});

export const toolbarDividerStyle: CSSProperties = {
  width: "1px",
  height: "1.25rem",
  background: cssVar("color-line"),
};
