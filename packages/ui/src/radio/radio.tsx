// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { radioInputStyle, radioRowContentStyle, radioRowInputStyle } from "./styles.js";
import { toRadioLabelStyle } from "./to-radio-label-style.js";
import type { RadioProps } from "./types.js";

export const Radio = ({ label, centered = false, row = false, ...rest }: RadioProps) => {
  return (
    <label style={toRadioLabelStyle(centered, row, rest.checked === true)}>
      <input
        type="radio"
        className="og-focusable og-radio"
        style={row ? radioRowInputStyle : radioInputStyle}
        {...rest}
      />
      <span style={row ? radioRowContentStyle : undefined}>{label}</span>
    </label>
  );
};
