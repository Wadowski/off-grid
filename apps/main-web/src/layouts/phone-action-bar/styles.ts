// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import { PHONE_TAB_BAR_HEIGHT } from "../../constants.js";

export const phoneActionBarStyle: CSSProperties = {
  position: "sticky",
  bottom: `calc(${PHONE_TAB_BAR_HEIGHT} + env(safe-area-inset-bottom))`,
  zIndex: 30,
  display: "grid",
  gridAutoFlow: "column",
  gridAutoColumns: "minmax(0, 1fr)",
  gap: tokens.space[2],
  margin: `0 -${tokens.space[4]} -${tokens.space[6]}`,
  padding: `${tokens.space[7]} ${tokens.space[4]}`,
  borderTop: `1px solid ${cssVar("color-surface-2")}`,
  background: cssVar("color-surface"),
};
