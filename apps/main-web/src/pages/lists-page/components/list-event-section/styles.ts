// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const listEventSectionStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  minWidth: 0,
  padding: `${tokens.space[8]} ${tokens.space[3]}`,
  border: `1px solid ${cssVar("color-line")}`,
  borderRadius: tokens.radius.md,
  background: cssVar("color-surface-low"),
};

export const listEventMessageStyle: CSSProperties = {
  display: "grid",
  flex: "1 1 9rem",
  justifyItems: "start",
  gap: tokens.space[1],
};

export const listEventBarStyle: CSSProperties = {
  ...listEventSectionStyle,
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[3],
};
