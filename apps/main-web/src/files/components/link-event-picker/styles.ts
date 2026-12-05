// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

const dialogBorder = `1px solid ${cssVar("color-line")}`;

export const linkEventPickerDialogStyle = (narrow: boolean): CSSProperties =>
  narrow
    ? { overflow: "hidden", textAlign: "start" }
    : {
        width: `min(${tokens.size.popover}, calc(100vw - 2rem))`,
        maxHeight: "calc(100vh - 3rem)",
        border: dialogBorder,
        borderRadius: tokens.radius.lg,
        background: cssVar("color-surface"),
        boxShadow: tokens.elevation[2],
        padding: 0,
        overflow: "hidden",
        textAlign: "start",
      };

export const linkEventPickerShellStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[4],
  minHeight: 0,
  maxHeight: "inherit",
  padding: tokens.space[5],
};

export const linkEventPickerListStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[4],
  minHeight: "12rem",
  maxHeight: "50vh",
  overflowY: "auto",
  minWidth: 0,
};

export const linkEventPickerFooterStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  gap: tokens.space[3],
};
