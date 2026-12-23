// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import { TAB_BAR_DOCKED_CLEARANCE } from "../../../../constants.js";

export const formActionBarStyle: CSSProperties = {
  position: "fixed",
  right: 0,
  bottom: TAB_BAR_DOCKED_CLEARANCE,
  left: 0,
  zIndex: 45,
  display: "grid",
  padding: `${tokens.space[7]} ${tokens.space[4]}`,
  borderTop: `1px solid ${cssVar("color-surface-2")}`,
  background: cssVar("color-surface"),
};

export const formActionBarScrollCss = `html { scroll-padding-bottom: calc(${TAB_BAR_DOCKED_CLEARANCE} + 5rem); }`;
