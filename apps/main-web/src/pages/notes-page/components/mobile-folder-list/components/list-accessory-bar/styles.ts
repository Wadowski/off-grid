// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import { PHONE_TAB_BAR_HEIGHT } from "../../../../../../constants.js";

export const listAccessoryBarStyle: CSSProperties = {
  position: "sticky",
  bottom: `calc(${PHONE_TAB_BAR_HEIGHT} + env(safe-area-inset-bottom))`,
  marginTop: "auto",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[3],
  padding: tokens.space[3],
  background: cssVar("color-surface"),
  borderTop: `1px solid ${cssVar("color-line")}`,
};
