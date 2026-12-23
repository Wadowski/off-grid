// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const pickerDialogStyle: CSSProperties = {
  border: "none",
  borderRadius: cssVar("radius-lg"),
  background: cssVar("color-surface"),
  display: "grid",
  gap: tokens.space[3],
  width: "min(40rem, 92vw)",
  padding: tokens.space[5],
};

export const pickerSheetStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[3],
  padding: tokens.space[4],
};

export const pickerHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
};

export const pickerRowStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: tokens.space[2],
};

export const pickerGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(8rem, 1fr))",
  gap: tokens.space[2],
};

export const pickerImageButtonStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  padding: tokens.space[2],
  borderRadius: cssVar("radius-md"),
  border: `1px solid ${cssVar("color-surface-2")}`,
  background: cssVar("color-surface"),
  color: cssVar("color-fg"),
  textAlign: "start",
  overflowWrap: "anywhere",
};

export const pickerImageButtonSelectedStyle: CSSProperties = {
  ...pickerImageButtonStyle,
  outline: `3px solid ${cssVar("color-primary")}`,
};

export const pickerImageFrameStyle: CSSProperties = {
  aspectRatio: "8 / 3",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  overflow: "hidden",
  borderRadius: cssVar("radius-md"),
  background: cssVar("color-surface-2"),
};

export const pickerImageStyle: CSSProperties = {
  width: "100%",
  height: "100%",
  objectFit: "cover",
};

export const pickerActionsStyle: CSSProperties = {
  display: "flex",
  justifyContent: "flex-end",
  gap: tokens.space[2],
};
