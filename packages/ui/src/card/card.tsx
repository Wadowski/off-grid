// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cardStyles } from "./styles.js";
import type { CardProps } from "./types.js";

export const Card = ({ children, variant = "elevated" }: CardProps) => {
  return <div style={cardStyles[variant]}>{children}</div>;
};
