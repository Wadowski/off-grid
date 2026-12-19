// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { TreeNode } from "../../tree/types.js";

export type OwnerFolderTreeProps = {
  readonly label: string;
  readonly nodes: readonly TreeNode[];
  readonly selectedFolderId: string | null;
  readonly onSelectFolder: (folderId: string) => void;
  readonly testId: string;
  readonly nodeTestIdPrefix: string;
};
