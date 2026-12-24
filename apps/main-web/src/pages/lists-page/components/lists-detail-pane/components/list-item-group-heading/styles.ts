// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const listItemGroupHeadingStyle: CSSProperties = {
  margin: 0,
  padding: `${tokens.space[8]} ${tokens.space[1]} ${tokens.space[1]}`,
  color: cssVar("color-muted"),
};
