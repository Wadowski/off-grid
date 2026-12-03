// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";

export const navIndicatorStyle = (index: number, count: number): CSSProperties =>
  ({
    "--og-nav-index": String(index),
    "--og-nav-count": String(count),
  }) as CSSProperties;
