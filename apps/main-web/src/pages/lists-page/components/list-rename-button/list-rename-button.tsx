// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon } from "@offgrid/ui";
import type { ListRenameButtonProps } from "./types.js";

export const ListRenameButton = ({ onClick }: ListRenameButtonProps) => (
  <Button
    variant="ghost"
    size="icon"
    ariaLabelTextId="lists.rename.action"
    onClick={onClick}
    data-testid="lists-rename-list"
  >
    <MaterialIcon name="edit" size="20px" color="currentColor" />
  </Button>
);
