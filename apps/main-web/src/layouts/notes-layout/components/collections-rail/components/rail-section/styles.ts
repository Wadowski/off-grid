// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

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
