// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { listItemGroupHeadingStyle } from "./styles.js";
import type { ListItemGroupHeadingProps } from "./types.js";

export const ListItemGroupHeading = ({ label, count }: ListItemGroupHeadingProps) => (
  <h3 style={listItemGroupHeadingStyle}>
    <Text variant="label" textId="lists.items.groupHeading" values={{ label, count }} />
  </h3>
);
