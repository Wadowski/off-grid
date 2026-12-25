// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const listDetailHeaderStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[8],
  minWidth: 0,
};

export const listDetailTitleRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[8],
  minWidth: 0,
};

export const listDetailHeadingStyle: CSSProperties = {
  display: "grid",
  flex: 1,
  minWidth: 0,
  overflowWrap: "anywhere",
};

export const listDetailMetaStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  columnGap: tokens.space[2],
  color: cssVar("color-muted"),
};
