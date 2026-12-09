// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text, cssVar } from "@offgrid/ui";
import type { NewFolderButtonProps } from "./types.js";

export const NewFolderButton = ({ onClick }: NewFolderButtonProps) => (
  <Button variant="secondary" fullWidth onClick={onClick} data-testid="rail-new-folder">
    <MaterialIcon name="add_circle" size="18px" color={cssVar("color-accent")} />
    <Text variant="action" textId="notes.rail.newFolderButton" />
  </Button>
);
