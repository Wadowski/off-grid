// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cardStyle, outlinedCardStyle } from "./styles.js";
import type { CardProps } from "./types.js";

export const Card = ({ children, variant = "raised", labelledBy, testId }: CardProps) => {
  const Element = labelledBy === undefined ? "div" : "section";
  return (
    <Element
      style={variant === "outlined" ? outlinedCardStyle : cardStyle}
      aria-labelledby={labelledBy}
      data-testid={testId}
    >
      {children}
    </Element>
  );
};
