// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../css-var.js";
import { tokens } from "../tokens.js";

export const railLinkStyle = (selected: boolean): CSSProperties => ({
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
  minWidth: 0,
  padding: `${tokens.space[2]} ${tokens.space[3]}`,
  borderRadius: tokens.radius.md,
  background: selected ? cssVar("color-accent-soft") : "transparent",
  color: selected ? cssVar("color-accent-fg") : cssVar("color-fg"),
  fontWeight: selected ? 600 : 400,
  textDecoration: "none",
});

export const railLinkLabelStyle: CSSProperties = {
  flex: 1,
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
};

export const railSectionStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  paddingTop: tokens.space[3],
  borderTop: `1px solid ${cssVar("color-line")}`,
  minWidth: 0,
};

export const railSectionHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
  minWidth: 0,
};

export const railSectionTitleStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
  minWidth: 0,
  color: cssVar("color-muted"),
};

export const railErrorStyle: CSSProperties = {
  display: "grid",
  justifyItems: "start",
  gap: tokens.space[2],
};

export const railSkeletonStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
};

export const railHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
  minWidth: 0,
};

export const railHeadingStyle: CSSProperties = {
  color: cssVar("color-muted"),
  textTransform: "uppercase",
};
