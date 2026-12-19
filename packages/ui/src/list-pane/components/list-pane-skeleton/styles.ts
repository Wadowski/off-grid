// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "../../../tokens.js";
import type { CSSProperties } from "react";

export const listPaneSkeletonCardStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  padding: `${tokens.space[2]} ${tokens.space[3]}`,
};

export const listPaneSkeletonListStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
};
