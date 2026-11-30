// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const pageColumnStyle: CSSProperties = {
  width: "100%",
  maxWidth: tokens.size.pageColumn,
  minWidth: 0,
  marginInline: "auto",
  boxSizing: "border-box",
};
