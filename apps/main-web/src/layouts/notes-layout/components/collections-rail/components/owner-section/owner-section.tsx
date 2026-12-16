// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, EmptyState, Text } from "@offgrid/ui";
import { toNotesPath } from "../../../../../../notes/to-notes-path.js";
import {
  SMART_VIEW_ALL,
  SMART_VIEW_ARCHIVED,
  SMART_VIEW_PINNED,
} from "../../../../../../notes/constants.js";
import { OwnerFolderTree } from "../owner-folder-tree/owner-folder-tree.js";
import { RailError } from "../rail-error/rail-error.js";
import { RailLink } from "../rail-link/rail-link.js";
import { RailSection } from "../rail-section/rail-section.js";
import { ownerSectionListStyle } from "./styles.js";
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
  return (
    <RailSection icon={icon} heading={heading} count={count} testId={testId}>
      {collections.status === "failed" ? (
        <RailError onRetry={onRetry} testId={`${testId}-error`} />
      ) : null}
      {collections.status === "ready" ? (
        <div style={ownerSectionListStyle}>
          {showSmartViews ? (
            <RailLink
              to={toNotesPath({ owner, folder: SMART_VIEW_ALL })}
              icon="description"
              selected={isSelected(SMART_VIEW_ALL)}
              count={collections.counts.all}
              testId="rail-all-notes"
            >
              <Text variant="body" element="span" textId="notes.rail.allNotes" />
            </RailLink>
          ) : null}
          {showSmartViews ? (
            <RailLink
              to={toNotesPath({ owner, folder: SMART_VIEW_PINNED })}
              icon="push_pin"
              selected={isSelected(SMART_VIEW_PINNED)}
              count={collections.counts.pinned}
              testId="rail-pinned"
            >
              <Text variant="body" element="span" textId="notes.rail.pinned" />
            </RailLink>
          ) : null}
          {collections.folders.length === 0 ? (
            <EmptyState
              testId={`${testId}-empty`}
              titleTextId="notes.empty.folders.title"
              hintTextId="notes.empty.folders.body"
              hintVariant="caption"
              iconName={null}
              layout="start"
              padding={cssVar("space-4")}
              role="status"
            />
          ) : (
            <OwnerFolderTree
              owner={owner}
              label={treeLabel}
              folders={collections.folders}
              selectedFolderId={isSelectedOwner ? selection.folder : null}
              onSelectFolder={onSelectFolder}
              testId={`${testId}-folders`}
            />
          )}
          {showSmartViews ? (
            <RailLink
              to={toNotesPath({ owner, folder: SMART_VIEW_ARCHIVED })}
              icon="archive"
              selected={isSelected(SMART_VIEW_ARCHIVED)}
              count={collections.counts.archived}
              testId="rail-archived"
            >
              <Text variant="body" element="span" textId="notes.rail.archived" />
            </RailLink>
          ) : null}
        </div>
      ) : null}
    </RailSection>
  );
};
