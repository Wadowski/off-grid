// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, cssVar, MaterialIcon } from "@offgrid/ui";
import type { ListShareButtonProps } from "./types.js";

export const ListShareButton = ({ onClick }: ListShareButtonProps) => (
  <Button
    variant="ghost"
    size="icon"
    ariaLabelTextId="lists.share.shareButton"
    aria-haspopup="dialog"
    onClick={onClick}
    data-testid="list-share-button"
  >
    <MaterialIcon name="person_add" size="1.5rem" color={cssVar("color-muted")} />
  </Button>
);
