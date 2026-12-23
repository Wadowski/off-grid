// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../css-var.js";
import type { CardVariant } from "./types.js";

const surfaceStyle: CSSProperties = {
  borderRadius: cssVar("radius-lg"),
  background: cssVar("color-surface"),
  color: cssVar("color-fg"),
};

export const cardStyles: Record<CardVariant, CSSProperties> = {
  elevated: { ...surfaceStyle, padding: cssVar("space-6"), boxShadow: cssVar("elevation-2") },
  outlined: {
    ...surfaceStyle,
    padding: cssVar("space-4"),
    border: `1px solid ${cssVar("color-surface-2")}`,
  },
};
