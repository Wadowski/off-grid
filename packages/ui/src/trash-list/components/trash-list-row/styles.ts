// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../../css-var.js";
import { tokens } from "../../../tokens.js";
import type { CSSProperties } from "react";

export const trashListRowStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  padding: tokens.space[3],
  borderRadius: tokens.radius.md,
  border: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface-low"),
};

export const trashListRowActionsStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: tokens.space[2],
};
