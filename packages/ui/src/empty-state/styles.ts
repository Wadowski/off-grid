// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "../tokens.js";
import type { CSSProperties } from "react";
import type { EmptyStateLayout } from "./types.js";

export const emptyStateStyle = (layout: EmptyStateLayout, padding: string): CSSProperties => ({
  display: "grid",
  justifyItems: layout === "centered" ? "center" : "start",
  gap: tokens.space[2],
  padding,
  textAlign: layout === "centered" ? "center" : "start",
  minWidth: 0,
});
