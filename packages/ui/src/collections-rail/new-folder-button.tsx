// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../button/button.js";
import { cssVar } from "../css-var.js";
import { MaterialIcon } from "../material-icon/material-icon.js";
import { Text } from "../text/text.js";
import type { RailNewFolderButtonProps } from "./types.js";

export const RailNewFolderButton = ({ onClick }: RailNewFolderButtonProps) => (
  <Button variant="secondary" fullWidth onClick={onClick} data-testid="rail-new-folder">
    <MaterialIcon name="add_circle" size="18px" color={cssVar("color-accent")} />
    <Text variant="action" textId="notes.rail.newFolderButton" />
  </Button>
);
