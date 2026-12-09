// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { SectionHeading } from "../section-heading/section-heading.js";
import { folderSectionListStyle, folderSectionStyle } from "./styles.js";
import type { FolderSectionProps } from "./types.js";

export const FolderSection = ({ heading, rows, emptyTextId, testId }: FolderSectionProps) => (
  <section style={folderSectionStyle} data-testid={testId}>
    <SectionHeading label={heading} />
    <div style={folderSectionListStyle}>
      {rows.length === 0 && emptyTextId !== undefined ? (
        <Text variant="caption" textId={emptyTextId} />
      ) : (
        rows
      )}
    </div>
  </section>
);
