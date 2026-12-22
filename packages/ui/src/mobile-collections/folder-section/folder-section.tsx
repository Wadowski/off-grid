// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SectionHeading } from "../section-heading/section-heading.js";
import { folderSectionListStyle, folderSectionStyle } from "./styles.js";
import type { FolderSectionProps } from "./types.js";

export const FolderSection = ({ heading, rows, empty, testId }: FolderSectionProps) => (
  <section style={folderSectionStyle} data-testid={testId}>
    <SectionHeading label={heading} />
    <div style={folderSectionListStyle}>
      {rows.length === 0 && empty !== undefined ? empty : rows}
    </div>
  </section>
);
