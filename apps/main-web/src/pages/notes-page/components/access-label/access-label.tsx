// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Tag, Text } from "@offgrid/ui";
import type { AccessLabelProps } from "./types.js";

export const AccessLabel = ({ accessType }: AccessLabelProps) => (
  <Tag tone={accessType === "edit" ? "accent" : "neutral"}>
    <Text
      variant="caption"
      textId={accessType === "edit" ? "notes.shared.canEdit" : "notes.shared.viewOnly"}
    />
  </Tag>
);
