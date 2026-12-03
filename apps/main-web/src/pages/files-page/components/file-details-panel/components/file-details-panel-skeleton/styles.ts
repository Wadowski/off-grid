// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const panelSkeletonStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[3],
  minWidth: 0,
};

export const panelSkeletonSectionStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  padding: tokens.space[3],
  borderRadius: cssVar("radius-md"),
  background: cssVar("color-surface-low"),
  minWidth: 0,
};

export const panelSkeletonSummaryStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  justifyItems: "start",
  minWidth: 0,
};
