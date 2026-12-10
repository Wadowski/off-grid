// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, cssVar, MaterialIcon } from "@offgrid/ui";
import type { ShareButtonProps } from "./types.js";

export const ShareButton = ({ onClick }: ShareButtonProps) => (
  <Button
    type="button"
    variant="ghost"
    size="icon"
    ariaLabelTextId="notes.share.shareButton"
    data-testid="note-share-button"
    onClick={onClick}
  >
    <MaterialIcon name="person_add" size="20px" color={cssVar("color-muted")} />
  </Button>
);
