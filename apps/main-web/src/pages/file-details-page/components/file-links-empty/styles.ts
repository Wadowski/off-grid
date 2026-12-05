// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const fileLinksEmptyStyle: CSSProperties = {
  padding: tokens.space[3],
  borderRadius: cssVar("radius-md"),
  background: cssVar("color-surface-low"),
  color: cssVar("color-muted"),
  minWidth: 0,
  display: "grid",
  gap: tokens.space[3],
  justifyItems: "start",
};
