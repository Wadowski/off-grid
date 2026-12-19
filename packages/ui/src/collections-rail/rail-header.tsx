// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../button/button.js";
import { cssVar } from "../css-var.js";
import { MaterialIcon } from "../material-icon/material-icon.js";
import { railHeaderStyle, railHeadingStyle } from "./styles.js";
import type { RailHeaderProps } from "./types.js";

export const RailHeader = ({
  onNewFolder,
  heading,
  newFolderLabelTextId,
  newFolderTitle,
}: RailHeaderProps) => (
  <div style={railHeaderStyle}>
    <span style={railHeadingStyle}>{heading}</span>
    {onNewFolder === undefined ? null : (
      <Button
        variant="ghost"
        size="icon"
        onClick={onNewFolder}
        ariaLabelTextId={newFolderLabelTextId}
        title={newFolderTitle}
        data-testid="rail-new-folder-icon"
      >
        <MaterialIcon name="create_new_folder" size="20px" color={cssVar("color-accent")} />
      </Button>
    )}
  </div>
);
