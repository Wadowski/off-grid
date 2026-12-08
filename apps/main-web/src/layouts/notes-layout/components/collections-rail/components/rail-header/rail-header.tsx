// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, cssVar, MaterialIcon, Text } from "@offgrid/ui";
import { railHeaderStyle, railHeadingStyle } from "./styles.js";
import type { RailHeaderProps } from "./types.js";

export const RailHeader = ({ onNewFolder }: RailHeaderProps) => (
  <div style={railHeaderStyle}>
    <Text variant="label" element="span" textId="notes.rail.heading" style={railHeadingStyle} />
    <Button
      variant="ghost"
      size="icon"
      onClick={onNewFolder}
      ariaLabelTextId="notes.rail.newFolderIcon"
      title="New folder"
      data-testid="rail-new-folder-icon"
    >
      <MaterialIcon name="create_new_folder" size="20px" color={cssVar("color-accent")} />
    </Button>
  </div>
);
