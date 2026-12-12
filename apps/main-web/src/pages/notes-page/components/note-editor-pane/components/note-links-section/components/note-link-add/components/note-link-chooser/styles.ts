// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const noteLinkChooserDialogStyle: CSSProperties = {
  width: `min(${tokens.size.popover}, calc(100vw - 2rem))`,
  border: `1px solid ${cssVar("color-line")}`,
  borderRadius: tokens.radius.lg,
  background: cssVar("color-surface"),
  boxShadow: tokens.elevation[2],
  padding: tokens.space[5],
  textAlign: "start",
};

export const noteLinkChooserActionsStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[3],
  marginTop: tokens.space[4],
};
