// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { TreeNode } from "@offgrid/ui";
import type { NoteFolder } from "./types.js";

const FOLDER_ICON = "folder";

const compareByName = (first: NoteFolder, second: NoteFolder): number =>
  first.name.localeCompare(second.name);

const toTreeNode = (folder: NoteFolder, folders: readonly NoteFolder[]): TreeNode => {
  const children = folders
    .filter((candidate) => candidate.parentId === folder.id)
    .sort(compareByName)
    .map((child) => toTreeNode(child, folders));
  return {
    id: folder.id,
    label: folder.name,
    icon: FOLDER_ICON,
    caption: String(folder.noteCount),
    hasChildren: children.length > 0,
    disabled: false,
    children,
  };
};

export const toFolderTreeNodes = (folders: readonly NoteFolder[]): TreeNode[] => {
  const folderIds = new Set(folders.map((folder) => folder.id));
  return folders
    .filter((folder) => folder.parentId === null || !folderIds.has(folder.parentId))
    .sort(compareByName)
    .map((folder) => toTreeNode(folder, folders));
};
