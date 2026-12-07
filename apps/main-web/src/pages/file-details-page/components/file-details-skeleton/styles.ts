// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const fileDetailsSkeletonStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[4],
  minWidth: 0,
};

export const fileDetailsSkeletonCardStyle: CSSProperties = {
  display: "grid",
  justifyItems: "start",
  gap: tokens.space[3],
  padding: tokens.space[3],
  borderRadius: cssVar("radius-lg"),
  border: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface"),
  minWidth: 0,
};

export const fileDetailsSkeletonRowStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) minmax(0, 2fr)",
  alignItems: "center",
  gap: tokens.space[3],
  minHeight: "2.5rem",
  borderBottom: `1px solid ${cssVar("color-line")}`,
};

export const fileDetailsSkeletonActionsStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: tokens.space[2],
  minWidth: 0,
};
