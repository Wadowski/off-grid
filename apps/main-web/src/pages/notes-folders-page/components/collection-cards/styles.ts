// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const collectionCardsStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: tokens.space[3],
};

export const collectionCardStyle: CSSProperties = {
  display: "grid",
  justifyItems: "start",
  alignContent: "space-between",
  gap: tokens.space[2],
  minHeight: "5.5rem",
  padding: tokens.space[3],
  borderRadius: tokens.radius.lg,
  border: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface"),
  color: cssVar("color-fg"),
  textDecoration: "none",
};
