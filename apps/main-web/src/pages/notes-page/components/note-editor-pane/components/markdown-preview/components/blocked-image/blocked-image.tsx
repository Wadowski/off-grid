// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { blockedImageStyle } from "./styles.js";
import type { BlockedImageProps } from "./types.js";

export const BlockedImage = ({ alt }: BlockedImageProps) => (
  <span style={blockedImageStyle} data-testid="note-blocked-image">
    <Text variant="caption" textId="notes.editor.imageBlocked" values={{ alt: alt ?? "" }} />
  </span>
);
