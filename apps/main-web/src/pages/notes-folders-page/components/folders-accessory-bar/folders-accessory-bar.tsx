// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import {
  foldersAccessoryBarStyle,
  foldersAccessoryComposeStyle,
  foldersAccessoryNewFolderStyle,
} from "./styles.js";
import type { FoldersAccessoryBarProps } from "./types.js";

export const FoldersAccessoryBar = ({
  onNewFolder,
  onCompose,
  composing,
}: FoldersAccessoryBarProps) => (
  <div style={foldersAccessoryBarStyle} data-testid="folders-accessory-bar">
    <div style={foldersAccessoryNewFolderStyle}>
      <Button variant="secondary" onClick={onNewFolder} data-testid="folders-new-folder">
        <MaterialIcon name="create_new_folder" size="20px" color="currentColor" />
        <Text variant="action" textId="notes.rail.newFolderButton" />
      </Button>
    </div>
    <div style={foldersAccessoryComposeStyle}>
      <Button
        variant="primary"
        fullWidth
        state={composing ? "loading" : "idle"}
        onClick={onCompose}
        data-testid="folders-compose"
      >
        <MaterialIcon name="edit_square" size="20px" color="currentColor" />
        <Text variant="action" textId="notes.list.newNote" />
      </Button>
    </div>
  </div>
);
