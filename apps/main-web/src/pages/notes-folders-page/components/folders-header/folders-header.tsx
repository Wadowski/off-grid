// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { foldersHeaderCountStyle, foldersHeaderStyle, foldersHeaderTitleStyle } from "./styles.js";
import type { FoldersHeaderProps } from "./types.js";

export const FoldersHeader = ({ count }: FoldersHeaderProps) => (
  <header style={foldersHeaderStyle}>
    <Text variant="heading" textId="notes.mobile.foldersTitle" style={foldersHeaderTitleStyle} />
    <Text
      variant="caption"
      textId="notes.mobile.collectionsCount"
      values={{ count }}
      style={foldersHeaderCountStyle}
    />
  </header>
);
