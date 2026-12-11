// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { TreeNode } from "@offgrid/ui";

export const disableTreeFolder = (
  nodes: readonly TreeNode[],
  folderId: string | null,
): TreeNode[] =>
  nodes.map((node) => ({
    ...node,
    disabled: node.disabled || node.id === folderId,
    children: disableTreeFolder(node.children ?? [], folderId),
  }));
