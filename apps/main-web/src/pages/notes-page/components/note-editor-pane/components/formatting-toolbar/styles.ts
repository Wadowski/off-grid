// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const formattingToolbarStyle: CSSProperties = {
  position: "sticky",
  bottom: tokens.space[3],
  justifySelf: "center",
  display: "flex",
  flexWrap: "nowrap",
  alignItems: "center",
  gap: tokens.space[1],
  width: "max-content",
  maxWidth: "100%",
  minWidth: 0,
  overflowX: "auto",
  padding: tokens.space[1],
  borderRadius: cssVar("radius-sm"),
  border: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface-high"),
  boxShadow: cssVar("elevation-2"),
};

export const formattingToolbarDockedStyle = (keyboardInset: number): CSSProperties => ({
  position: "fixed",
  right: 0,
  bottom: `${keyboardInset}px`,
  left: 0,
  zIndex: 30,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-around",
  gap: tokens.space[1],
  boxSizing: "border-box",
  width: "100%",
  padding: `${tokens.space[1]} ${tokens.space[2]} calc(${tokens.space[1]} + env(safe-area-inset-bottom))`,
  borderTop: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface-high"),
});

export const toolbarDividerStyle: CSSProperties = {
  width: "1px",
  height: "1.25rem",
  background: cssVar("color-line"),
};
