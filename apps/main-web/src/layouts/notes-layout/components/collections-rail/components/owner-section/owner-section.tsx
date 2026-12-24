// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { OwnerSection as SharedOwnerSection } from "@offgrid/ui";
import { Link } from "react-router-dom";
import { toFolderTreeNodes } from "../../../../../../notes/to-folder-tree-nodes.js";
import { withFolderActions } from "../owner-folder-tree/with-folder-actions.js";
import { OWNER_SECTION_EMPTY_LABELS, OWNER_SECTION_NODE_TEST_ID_PREFIX } from "./constants.js";
import type { OwnerSectionProps } from "./types.js";

export const OwnerSection = ({
  owner,
  heading,
  icon,
  count,
  collections,
  selection,
  treeLabel,
  onSelectFolder,
  onRetry,
  testId,
}: OwnerSectionProps) => {
  const isSelectedOwner = selection.owner === owner;

  return (
    <SharedOwnerSection
      testIds={{
        section: testId,
        error: `${testId}-error`,
        empty: `${testId}-empty`,
        tree: `${testId}-folders`,
        nodePrefix: OWNER_SECTION_NODE_TEST_ID_PREFIX,
      }}
      emptyLabels={OWNER_SECTION_EMPTY_LABELS}
      heading={heading}
      icon={icon}
      count={count}
      status={collections.status}
      treeLabel={treeLabel}
      leadingLinks={[]}
      trailingLinks={[]}
      nodes={withFolderActions(toFolderTreeNodes(collections.folders), collections.folders, owner)}
      selectedFolderId={isSelectedOwner ? selection.folder : null}
      onSelectFolder={onSelectFolder}
      renderLink={(to, linkProps) => <Link to={to} {...linkProps} />}
      onRetry={onRetry}
    />
  );
};
