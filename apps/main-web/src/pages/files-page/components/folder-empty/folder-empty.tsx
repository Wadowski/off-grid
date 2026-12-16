// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EmptyState } from "@offgrid/ui";
import { folderEmptyPadding } from "./styles.js";

export const FolderEmpty = () => (
  <EmptyState
    role="status"
    testId="files-empty"
    titleTextId="files.folder.emptyHeading"
    hintTextId="files.folder.emptyHint"
    iconName="folder_open"
    iconTone="folder"
    padding={folderEmptyPadding}
  />
);
