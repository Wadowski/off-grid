// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const userMenuLinkStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[1],
  width: "100%",
  boxSizing: "border-box",
  padding: tokens.space[2],
  borderRadius: tokens.radius.md,
  borderStyle: "solid",
  borderWidth: "1px",
  borderColor: "var(--og-color-line)",
  background: "var(--og-color-surface)",
  color: "var(--og-color-fg)",
  fontFamily: tokens.font.family.base,
  textAlign: "start",
  textDecoration: "none",
  cursor: "pointer",
};
