// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const folderSectionStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
};

export const folderSectionHeadingStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
  color: cssVar("color-muted"),
};

export const folderSectionListStyle: CSSProperties = {
  display: "grid",
  borderRadius: tokens.radius.lg,
  border: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface"),
  overflow: "hidden",
};
