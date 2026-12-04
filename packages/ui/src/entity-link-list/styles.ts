// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../css-var.js";

export const entityLinkListStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: cssVar("space-4"),
  minWidth: 0,
};
