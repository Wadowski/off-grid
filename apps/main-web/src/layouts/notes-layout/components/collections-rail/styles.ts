// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const collectionsRailStyle: CSSProperties = {
  display: "grid",
  alignContent: "start",
  gap: tokens.space[4],
  boxSizing: "border-box",
  padding: tokens.space[4],
  borderRadius: tokens.radius.lg,
  border: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface"),
  color: cssVar("color-fg"),
  minWidth: 0,
  maxHeight: "100%",
  overflowY: "auto",
};

export const collectionsRailSectionsStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[4],
  minWidth: 0,
};
