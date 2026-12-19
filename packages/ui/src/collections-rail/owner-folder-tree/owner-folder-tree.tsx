// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useState } from "react";
import { toToggledExpandedIds } from "../../tree/to-toggled-expanded-ids.js";
import { Tree } from "../../tree/tree.js";
import type { OwnerFolderTreeProps } from "./types.js";

export const OwnerFolderTree = ({
  label,
  nodes,
  selectedFolderId,
  onSelectFolder,
  testId,
  nodeTestIdPrefix,
}: OwnerFolderTreeProps) => {
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(new Set());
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
      nodeTestIdPrefix={nodeTestIdPrefix}
    />
  );
};
