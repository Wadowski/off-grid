// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const openPlannerLinkStyle: CSSProperties = {
  alignSelf: "flex-start",
  textDecoration: "none",
  padding: `${tokens.space[1]} 0`,
  borderRadius: tokens.radius.md,
};
