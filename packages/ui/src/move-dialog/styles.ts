// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../css-var.js";
import { tokens } from "../tokens.js";
import type { CSSProperties } from "react";

export const moveDialogStyle = (narrow: boolean): CSSProperties => ({
  width: narrow ? "100%" : "min(32rem, 100%)",
  maxHeight: "85vh",
  overflow: "auto",
});

export const moveDialogShellStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[4],
  padding: tokens.space[5],
};

export const moveDialogFooterStyle: CSSProperties = {
  display: "flex",
  justifyContent: "flex-end",
  gap: tokens.space[2],
  flexWrap: "wrap",
};

export const moveDialogNoticeStyle: CSSProperties = {
  padding: tokens.space[3],
  borderRadius: tokens.radius.md,
  background: cssVar("color-surface-low"),
};
