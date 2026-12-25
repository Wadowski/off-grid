// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { fieldsStyle, narrowFieldsStyle, withoutServingsFieldsStyle } from "./styles.js";

export const toFieldsStyle = (narrow: boolean, servingsShown: boolean): CSSProperties => {
  if (!servingsShown) {
    return withoutServingsFieldsStyle;
  }
  return narrow ? narrowFieldsStyle : fieldsStyle;
};
