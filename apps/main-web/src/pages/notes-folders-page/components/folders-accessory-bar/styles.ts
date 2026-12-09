// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const foldersAccessoryBarStyle: CSSProperties = {
  position: "sticky",
  bottom: tokens.space[4],
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[3],
  padding: `${tokens.space[2]} ${tokens.space[3]}`,
  borderRadius: tokens.radius.full,
  background: cssVar("color-surface"),
  boxShadow: tokens.elevation[2],
};
