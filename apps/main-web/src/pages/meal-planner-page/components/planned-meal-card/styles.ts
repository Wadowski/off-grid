// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const cardStyle: CSSProperties = {
  position: "relative",
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[1],
  padding: tokens.space[2],
  borderRadius: cssVar("radius-md"),
  background: cssVar("color-accent-soft"),
  color: cssVar("color-fg"),
  listStyle: "none",
  minWidth: 0,
};

export const cardTitleStyle: CSSProperties = {
  paddingRight: tokens.space[5],
  fontWeight: tokens.font.weight.semibold,
  overflowWrap: "anywhere",
};

export const cardMetaStyle: CSSProperties = {
  color: cssVar("color-muted"),
};

export const cardMenuStyle: CSSProperties = {
  position: "absolute",
  top: "2px",
  right: "2px",
};
