// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listPaneStyle } from "./styles.js";
import type { ListPaneProps } from "./types.js";

export const ListPane = ({ label, testId, children }: ListPaneProps) => (
  <div role="region" style={listPaneStyle} aria-label={label} data-testid={testId}>
    {children}
  </div>
);
