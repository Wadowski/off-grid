// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { radioCenteredLabelStyle, radioInputStyle, radioLabelStyle } from "./styles.js";
import type { RadioProps } from "./types.js";

export const Radio = ({ label, centered = false, ...rest }: RadioProps) => {
  return (
    <label style={centered ? radioCenteredLabelStyle : radioLabelStyle}>
      <input type="radio" className="og-focusable og-radio" style={radioInputStyle} {...rest} />
      <span>{label}</span>
    </label>
  );
};
