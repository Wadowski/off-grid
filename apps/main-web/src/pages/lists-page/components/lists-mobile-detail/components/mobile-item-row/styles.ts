// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const mobileItemRowStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) auto auto auto",
  alignItems: "center",
  columnGap: tokens.space[8],
  minHeight: "3rem",
  padding: `${tokens.space[7]} ${tokens.space[8]}`,
  background: cssVar("color-surface"),
  border: `1px solid ${cssVar("color-line")}`,
  borderRadius: cssVar("radius-lg"),
};

export const mobileItemEditingRowStyle: CSSProperties = {
  ...mobileItemRowStyle,
  gridTemplateColumns: "minmax(0, 1fr)",
};

export const mobileItemTextStyle: CSSProperties = {
  minWidth: 0,
};

export const mobileItemDoneTextStyle: CSSProperties = {
  textDecoration: "line-through",
  color: cssVar("color-muted"),
};

export const mobileUnassignedAvatarStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
  width: "1.5rem",
  height: "1.5rem",
  borderRadius: cssVar("radius-full"),
  border: `1px dashed ${cssVar("color-outline")}`,
  background: cssVar("color-surface-2"),
  color: cssVar("color-outline"),
  fontSize: cssVar("font-size-label-md"),
  lineHeight: 1,
};
