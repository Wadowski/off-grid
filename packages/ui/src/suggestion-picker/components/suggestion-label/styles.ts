// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../../../css-var.js";

export const suggestionMarkStyle: CSSProperties = {
  background: "transparent",
  color: cssVar("color-primary"),
};

export const suggestionMarkTextStyle: CSSProperties = {
  fontWeight: cssVar("font-weight-semibold"),
};

export const suggestionLabelStyle: CSSProperties = {
  overflowWrap: "anywhere",
};
