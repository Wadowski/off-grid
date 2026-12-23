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

export const pickerActionsStyle: CSSProperties = {
  display: "flex",
  justifyContent: "flex-end",
  gap: tokens.space[2],
};
