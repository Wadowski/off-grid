// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { TreeNode } from "@offgrid/ui";
import type { MouseEvent } from "react";
import { FolderActionsMenu } from "../../../folder-actions-menu/folder-actions-menu.js";
import type { NoteFolder, NoteOwner } from "../../../../../../notes/types.js";

const stopRowSelection = (event: MouseEvent<HTMLSpanElement>): void => {
  event.stopPropagation();
};

export const withFolderActions = (
  nodes: readonly TreeNode[],
  folders: readonly NoteFolder[],
  owner: NoteOwner,
): TreeNode[] =>
  nodes.map((node) => {
    const folder = folders.find((candidate) => candidate.id === node.id);
    return {
      ...node,
      children: withFolderActions(node.children ?? [], folders, owner),
      caption:
        folder === undefined ? (
          node.caption
        ) : (
          <>
            {node.caption}
            <span onClick={stopRowSelection}>
              <FolderActionsMenu folder={folder} owner={owner} />
            </span>
          </>
        ),
    };
  });
