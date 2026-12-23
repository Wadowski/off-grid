// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { tokens } from "../../../tokens.js";

export const suggestionLoadingStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  padding: `${tokens.space[2]} ${tokens.space[4]}`,
};
