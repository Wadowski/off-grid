// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Tag } from "../tag/tag.js";
import { Text } from "../text/text.js";
import type { AccessLabelProps } from "./types.js";

export const AccessLabel = ({ canEdit, canEditTextId, viewOnlyTextId }: AccessLabelProps) => (
  <Tag tone={canEdit ? "accent" : "neutral"}>
    <Text variant="caption" textId={canEdit ? canEditTextId : viewOnlyTextId} />
  </Tag>
);
