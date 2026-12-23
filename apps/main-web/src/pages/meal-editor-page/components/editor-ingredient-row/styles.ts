// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const editorRowStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) 4.5rem 5rem 2.25rem",
  alignItems: "stretch",
  gap: tokens.space[2],
};

export const phoneEditorRowStyle: CSSProperties = {
  ...editorRowStyle,
  gridTemplateColumns: "minmax(0, 1fr) 4.5rem 5rem 2.75rem",
};

export const editorRowNameStyle: CSSProperties = {
  alignSelf: "center",
  overflowWrap: "anywhere",
  fontWeight: cssVar("font-weight-semibold"),
};

export const editorRowCellStyle: CSSProperties = {
  display: "grid",
  alignItems: "stretch",
  minWidth: 0,
};

export const editorRowUnitTextStyle: CSSProperties = {
  alignSelf: "center",
};
