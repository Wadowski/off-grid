// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "../../../tokens.js";
import type { CSSProperties } from "react";

export const listPaneEndStyle: CSSProperties = {
  display: "grid",
  justifyItems: "center",
  gap: tokens.space[2],
  minHeight: tokens.space[4],
};
