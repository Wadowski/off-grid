// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { foldersHeaderStyle } from "./styles.js";
import type { FoldersHeaderProps } from "./types.js";

export const FoldersHeader = ({ title, caption }: FoldersHeaderProps) => (
  <header style={foldersHeaderStyle}>
    {title}
    {caption}
  </header>
);
