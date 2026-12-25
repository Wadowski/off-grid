// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";

export const plannerViewToggleStyle = (wide: boolean): CSSProperties => ({
  flex: "none",
  width: wide ? "12rem" : "auto",
});
