// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";

// The position and item count are unitless custom properties read by the
// indicator rules in appShellCss. React sets them; CSS does the geometry.
export const navIndicatorStyle = (index: number, count: number): CSSProperties =>
  ({
    "--og-nav-index": String(index),
    "--og-nav-count": String(count),
  }) as CSSProperties;
