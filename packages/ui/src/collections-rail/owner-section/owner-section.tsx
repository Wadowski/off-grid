// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../css-var.js";
import { EmptyState } from "../../empty-state/empty-state.js";
import { OwnerFolderTree } from "../owner-folder-tree/owner-folder-tree.js";
import { RailError } from "../rail-error.js";
import { RailSection } from "../rail-section.js";
import { SectionLink } from "./components/section-link/section-link.js";
import { ownerSectionListStyle } from "./styles.js";
import type { OwnerSectionProps } from "./types.js";

export const OwnerSection = ({
  testIds,
  emptyLabels,
  heading,
  icon,
  count,
  status,
  treeLabel,
  leadingLinks,
  trailingLinks,
  nodes,
  selectedFolderId,
  onSelectFolder,
  renderLink,
  onRetry,
}: OwnerSectionProps) => (
  <RailSection icon={icon} heading={heading} count={count} testId={testIds.section}>
    {status === "failed" ? <RailError onRetry={onRetry} testId={testIds.error} /> : null}
    {status === "ready" ? (
      <div style={ownerSectionListStyle}>
        {leadingLinks.map((link) => (
          <SectionLink key={link.key} link={link} renderLink={renderLink} />
        ))}
        {nodes.length === 0 ? (
          <EmptyState
            testId={testIds.empty}
            titleTextId={emptyLabels.titleTextId}
            hintTextId={emptyLabels.hintTextId}
            hintVariant="caption"
            iconName={null}
            layout="start"
            padding={cssVar("space-4")}
            role="status"
          />
        ) : (
          <OwnerFolderTree
            label={treeLabel}
            nodes={nodes}
            selectedFolderId={selectedFolderId}
            onSelectFolder={onSelectFolder}
            testId={testIds.tree}
            nodeTestIdPrefix={testIds.nodePrefix}
          />
        )}
        {trailingLinks.map((link) => (
          <SectionLink key={link.key} link={link} renderLink={renderLink} />
        ))}
      </div>
    ) : null}
  </RailSection>
);
