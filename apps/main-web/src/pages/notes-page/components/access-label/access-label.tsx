// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Tag, Text } from "@offgrid/ui";
import type { AccessLabelProps } from "./types.js";

export const AccessLabel = ({ canEdit }: AccessLabelProps) => (
  <Tag tone={canEdit ? "accent" : "neutral"}>
    <Text variant="caption" textId={canEdit ? "notes.shared.canEdit" : "notes.shared.viewOnly"} />
  </Tag>
);
