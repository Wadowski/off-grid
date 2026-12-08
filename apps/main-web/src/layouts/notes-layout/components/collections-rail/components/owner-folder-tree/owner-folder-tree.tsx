// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Tree } from "@offgrid/ui";
import { useState } from "react";
import { toFolderTreeNodes } from "../../../../../../notes/to-folder-tree-nodes.js";
import type { OwnerFolderTreeProps } from "./types.js";

export const OwnerFolderTree = ({
  label,
  folders,
  selectedFolderId,
  onSelectFolder,
  testId,
}: OwnerFolderTreeProps) => {
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(new Set());
  const nodes = toFolderTreeNodes(folders);
  const toggleExpanded = (id: string) =>
    setExpandedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });

  return (
    <Tree
      label={label}
      nodes={nodes}
      expandedIds={expandedIds}
      selectedId={selectedFolderId}
      onSelect={onSelectFolder}
      onToggle={toggleExpanded}
      testId={testId}
      nodeTestIdPrefix="rail-folder-"
    />
  );
};
