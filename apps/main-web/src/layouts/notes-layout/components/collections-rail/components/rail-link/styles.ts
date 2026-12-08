// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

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

export const railLinkCountStyle = (selected: boolean): CSSProperties => ({
  flexShrink: 0,
  fontFamily: cssVar("font-family-mono"),
  color: selected ? cssVar("color-accent-fg") : cssVar("color-muted"),
});
