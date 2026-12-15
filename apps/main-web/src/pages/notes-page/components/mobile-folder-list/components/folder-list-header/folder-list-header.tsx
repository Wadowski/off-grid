// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon, Text } from "@offgrid/ui";
import { Link } from "react-router-dom";
import {
  folderListActionsStyle,
  folderListBackRowStyle,
  folderListBackStyle,
  folderListHeaderStyle,
  folderListTitleStyle,
} from "./styles.js";
import type { FolderListHeaderProps } from "./types.js";

export const FolderListHeader = ({ backTo, title, subtitle, actions }: FolderListHeaderProps) => (
  <header style={folderListHeaderStyle} data-testid="folder-list-header">
    <div style={folderListBackRowStyle}>
      <Link to={backTo} style={folderListBackStyle} data-testid="folder-list-back">
        <MaterialIcon name="chevron_left" size="24px" color="currentColor" />
        <Text variant="action" textId="notes.mobile.backToFolders" />
      </Link>
      <div style={folderListActionsStyle}>{actions}</div>
    </div>
    <div style={folderListTitleStyle}>
      {title}
      {subtitle}
    </div>
  </header>
);
