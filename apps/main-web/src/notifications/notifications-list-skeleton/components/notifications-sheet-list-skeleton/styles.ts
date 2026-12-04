// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const notificationsSheetListSkeletonStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[3],
  flex: 1,
  minHeight: 0,
  overflowY: "hidden",
  padding: tokens.space[4],
};

export const notificationsSheetListSkeletonRowStyle: CSSProperties = {
  borderRadius: cssVar("radius-lg"),
  background: cssVar("color-surface-low"),
  boxShadow: cssVar("elevation-1"),
};
