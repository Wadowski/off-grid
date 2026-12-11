// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const noteShareDialogStyle = (narrow: boolean): CSSProperties =>
  narrow
    ? { overflow: "hidden", textAlign: "start" }
    : {
        width: `min(${tokens.size.popover}, calc(100vw - 2rem))`,
        maxHeight: "calc(100vh - 3rem)",
        border: `1px solid ${cssVar("color-line")}`,
        borderRadius: tokens.radius.lg,
        background: cssVar("color-surface"),
        boxShadow: tokens.elevation[2],
        padding: 0,
        overflow: "hidden",
        textAlign: "start",
      };

export const noteShareDialogShellStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[4],
  minHeight: 0,
  maxHeight: "inherit",
  overflowY: "auto",
  padding: tokens.space[5],
};

export const noteShareDialogHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[3],
};

export const noteShareDialogErrorStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[2],
};
