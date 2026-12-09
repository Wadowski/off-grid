// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const sharedNoteLinkStyle = (selected: boolean): CSSProperties => ({
  display: "block",
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  padding: `${tokens.space[1]} ${tokens.space[2]}`,
  borderRadius: tokens.radius.md,
  background: selected ? cssVar("color-accent-soft") : "transparent",
  color: selected ? cssVar("color-accent-fg") : cssVar("color-fg"),
  fontWeight: selected ? 600 : 400,
  textDecoration: "none",
});
