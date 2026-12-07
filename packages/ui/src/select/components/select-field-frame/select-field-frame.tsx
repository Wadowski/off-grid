// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../../css-var.js";
import { MaterialIcon } from "../../../material-icon/material-icon.js";
import {
  selectFieldChevronStyle,
  selectFieldFrameStyle,
  selectFieldSwatchStyle,
} from "./styles.js";
import type { SelectFieldFrameProps } from "./types.js";

export const SelectFieldFrame = ({ swatch, children }: SelectFieldFrameProps) => (
  <div style={selectFieldFrameStyle} className="og-select-field-frame">
    <span data-testid="select-swatch" aria-hidden="true" style={selectFieldSwatchStyle(swatch)} />
    {children}
    <span style={selectFieldChevronStyle}>
      <span className="og-select-chevron">
        <MaterialIcon name="expand_more" size="1.25rem" color={cssVar("color-muted")} />
      </span>
    </span>
  </div>
);
