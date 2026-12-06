// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const linkFilePickerStatusStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: tokens.space[3],
  padding: tokens.space[3],
  borderRadius: cssVar("radius-md"),
  background: cssVar("color-surface-low"),
  color: cssVar("color-muted"),
};

export const linkFilePickerSkeletonStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[3],
};
