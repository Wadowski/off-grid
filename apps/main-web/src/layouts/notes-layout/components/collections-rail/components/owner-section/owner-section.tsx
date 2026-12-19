// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { OwnerSection as SharedOwnerSection, type RailSectionLink } from "@offgrid/ui";
import { Link } from "react-router-dom";
import {
  SMART_VIEW_ALL,
  SMART_VIEW_ARCHIVED,
  SMART_VIEW_PINNED,
} from "../../../../../../notes/constants.js";
import { toFolderTreeNodes } from "../../../../../../notes/to-folder-tree-nodes.js";
import { toNotesPath } from "../../../../../../notes/to-notes-path.js";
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
  showSmartViews,
  onSelectFolder,
  onRetry,
  testId,
}: OwnerSectionProps) => {
  const isSelectedOwner = selection.owner === owner;
  const isSelected = (folder: string) => isSelectedOwner && selection.folder === folder;
  const smartViewLink = (
    folder: string,
    link: Pick<RailSectionLink, "icon" | "count" | "labelTextId" | "testId">,
  ): RailSectionLink => ({
    key: folder,
    to: toNotesPath({ owner, folder }),
    selected: isSelected(folder),
    ...link,
  });
  const leadingLinks: RailSectionLink[] = showSmartViews
    ? [
        smartViewLink(SMART_VIEW_ALL, {
          icon: "description",
          count: collections.counts.all,
          labelTextId: "notes.rail.allNotes",
          testId: "rail-all-notes",
        }),
        smartViewLink(SMART_VIEW_PINNED, {
          icon: "push_pin",
          count: collections.counts.pinned,
          labelTextId: "notes.rail.pinned",
          testId: "rail-pinned",
        }),
      ]
    : [];
  const trailingLinks: RailSectionLink[] = showSmartViews
    ? [
        smartViewLink(SMART_VIEW_ARCHIVED, {
          icon: "archive",
          count: collections.counts.archived,
          labelTextId: "notes.rail.archived",
          testId: "rail-archived",
        }),
      ]
    : [];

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
      leadingLinks={leadingLinks}
      trailingLinks={trailingLinks}
      nodes={withFolderActions(toFolderTreeNodes(collections.folders), collections.folders, owner)}
      selectedFolderId={isSelectedOwner ? selection.folder : null}
      onSelectFolder={onSelectFolder}
      renderLink={(to, linkProps) => <Link to={to} {...linkProps} />}
      onRetry={onRetry}
    />
  );
};
