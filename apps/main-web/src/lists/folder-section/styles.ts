// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const folderSectionStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
};

export const folderSectionListStyle: CSSProperties = {
  display: "grid",
  borderRadius: tokens.radius.lg,
  background: cssVar("color-surface"),
  boxShadow: tokens.elevation[1],
  overflow: "hidden",
};
