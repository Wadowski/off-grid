// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

const dialogBorder = `1px solid ${cssVar("color-line")}`;

export const discardDialogStyle = (narrow: boolean): CSSProperties =>
  narrow
    ? { whiteSpace: "normal", textAlign: "start", overflow: "hidden" }
    : {
        whiteSpace: "normal",
        textAlign: "start",
        width: `min(${tokens.size.popover}, calc(100vw - 2rem))`,
        maxHeight: "calc(100vh - 3rem)",
        border: dialogBorder,
        borderRadius: tokens.radius.lg,
        background: cssVar("color-surface"),
        boxShadow: tokens.elevation[2],
        padding: 0,
        overflow: "hidden",
      };

export const discardDialogShellStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  minHeight: 0,
  maxHeight: "inherit",
};

export const discardDialogTextStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[2],
  padding: `${tokens.space[5]} ${tokens.space[5]} 0`,
};

export const discardDialogFooterStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  gap: tokens.space[3],
  padding: `${tokens.space[3]} ${tokens.space[5]}`,
  borderTop: dialogBorder,
};
