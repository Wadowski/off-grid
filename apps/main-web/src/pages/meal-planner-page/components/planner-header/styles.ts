// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const headerStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
  flexWrap: "wrap",
};

export const headerStackStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[3],
};

export const headerActionsStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
};

export const buttonLabelStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: tokens.space[1],
  whiteSpace: "nowrap",
  minHeight: "1.5rem",
};

export const totalsNoteStyle: CSSProperties = {
  color: cssVar("color-muted"),
};

export const headerTitleRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[5],
};
