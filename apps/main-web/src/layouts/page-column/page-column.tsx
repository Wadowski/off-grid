// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { pageColumnStyle } from "./styles.js";
import type { PageColumnProps } from "./types.js";

export const PageColumn = ({ children }: PageColumnProps) => (
  <div style={pageColumnStyle} data-testid="page-column">
    {children}
  </div>
);
