// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

const TAB_BAR_HEIGHT = "4rem";

export const phoneActionBarStyle: CSSProperties = {
  position: "sticky",
  bottom: TAB_BAR_HEIGHT,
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
