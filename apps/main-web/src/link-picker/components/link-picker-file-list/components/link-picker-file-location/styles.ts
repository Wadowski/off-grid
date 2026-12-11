// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const linkPickerFileLocationStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
  minWidth: 0,
  color: cssVar("color-muted"),
};

export const linkPickerFileLocationPathStyle: CSSProperties = {
  minWidth: 0,
  overflowWrap: "anywhere",
};
