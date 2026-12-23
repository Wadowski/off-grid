// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const editorStepStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[1],
  padding: `${tokens.space[7]} ${tokens.space[8]}`,
  border: `1px solid ${cssVar("color-surface-2")}`,
  borderRadius: cssVar("radius-md"),
  background: cssVar("color-surface-low"),
};

export const editorStepHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
};

export const editorStepNameStyle: CSSProperties = {
  fontWeight: cssVar("font-weight-semibold"),
};

export const earlyPrepFieldsStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  alignItems: "end",
  gap: tokens.space[2],
};
