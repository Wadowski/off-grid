// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "../../../tokens.js";
import type { CSSProperties } from "react";

export const mobileListSearchFieldStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
  minWidth: 0,
};

export const mobileListSearchInputStyle: CSSProperties = {
  flex: 1,
  minWidth: 0,
};
