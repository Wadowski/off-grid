// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Tree } from "@offgrid/ui";
import { useState } from "react";
import { toToggledExpandedIds } from "../../../../../../files/to-toggled-expanded-ids.js";
import { toFolderTreeNodes } from "../../../../../../notes/to-folder-tree-nodes.js";
import { withFolderActions } from "./with-folder-actions.js";
import type { OwnerFolderTreeProps } from "./types.js";

export const OwnerFolderTree = ({
  label,
  owner,
  folders,
  selectedFolderId,
  onSelectFolder,
  testId,
}: OwnerFolderTreeProps) => {
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(new Set());
  const nodes = withFolderActions(toFolderTreeNodes(folders), folders, owner);
  const toggleExpanded = (id: string) =>
    setExpandedIds((current) => toToggledExpandedIds(current, id));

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
