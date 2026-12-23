// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import {
  radioCenteredLabelStyle,
  radioCheckedRowLabelStyle,
  radioLabelStyle,
  radioRowLabelStyle,
} from "./styles.js";

export const toRadioLabelStyle = (
  centered: boolean,
  row: boolean,
  checked: boolean,
): CSSProperties => {
  if (row) {
    return checked ? radioCheckedRowLabelStyle : radioRowLabelStyle;
  }
  return centered ? radioCenteredLabelStyle : radioLabelStyle;
};
