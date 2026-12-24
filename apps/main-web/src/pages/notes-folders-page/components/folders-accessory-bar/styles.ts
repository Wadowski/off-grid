// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import { PHONE_TAB_BAR_HEIGHT } from "../../../../constants.js";

export const foldersAccessoryBarStyle: CSSProperties = {
  position: "sticky",
  bottom: `calc(${PHONE_TAB_BAR_HEIGHT} + env(safe-area-inset-bottom) + ${tokens.space[3]})`,
  marginTop: "auto",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[3],
  padding: `${tokens.space[2]} ${tokens.space[3]}`,
  borderRadius: tokens.radius.lg,
  background: cssVar("color-surface"),
  boxShadow: tokens.elevation[2],
};

export const foldersAccessoryNewFolderStyle: CSSProperties = {
  flexShrink: 0,
  whiteSpace: "nowrap",
};

export const foldersAccessoryComposeStyle: CSSProperties = {
  flex: 1,
  minWidth: 0,
};
