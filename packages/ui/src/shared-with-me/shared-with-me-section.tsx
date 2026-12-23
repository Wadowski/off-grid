// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../css-var.js";
import { EmptyState } from "../empty-state/empty-state.js";
import { RailError } from "../collections-rail/rail-error.js";
import { RailSection } from "../collections-rail/rail-section.js";
import { Text } from "../text/text.js";
import { SharedSectionSkeleton } from "./components/shared-section-skeleton/shared-section-skeleton.js";
import { SharerGroup } from "./components/sharer-group/sharer-group.js";
import { sharedSectionCompactEmptyStyle, sharedSectionGroupsStyle } from "./styles.js";
import type { SharedWithMeSectionProps } from "./types.js";

export const SharedWithMeSection = ({
  labels,
  testIds,
  status,
  groups,
  count,
  onRetry,
  renderItem,
  compactEmpty = false,
}: SharedWithMeSectionProps) => (
  <RailSection
    icon="group"
    heading={<Text variant="label" element="span" textId={labels.heading} />}
    countLabel={
      status === "ready" ? (
        <Text variant="caption" element="span" textId={labels.countTextId} values={{ count }} />
      ) : null
    }
    testId={testIds.section}
  >
    {status === "loading" ? <SharedSectionSkeleton testId={testIds.skeleton} /> : null}
    {status === "failed" ? (
      <RailError onRetry={onRetry} testId={testIds.error} messageTextId={labels.loadFailed} />
    ) : null}
    {status === "ready" && groups.length === 0 && compactEmpty ? (
      <div style={sharedSectionCompactEmptyStyle} data-testid={testIds.empty} role="status">
        <Text variant="caption" textId={labels.emptyTitle} />
      </div>
    ) : null}
    {status === "ready" && groups.length === 0 && !compactEmpty ? (
      <EmptyState
        testId={testIds.empty}
        titleTextId={labels.emptyTitle}
        hintTextId={labels.emptyHint}
        hintVariant="caption"
        iconName={null}
        layout="start"
        padding={cssVar("space-4")}
        role="status"
      />
    ) : null}
    {status === "ready" && groups.length > 0 ? (
      <div style={sharedSectionGroupsStyle}>
        {groups.map((group, index) => (
          <SharerGroup
            key={group.sharedByUserId}
            groupLabel={labels.groupLabel}
            testId={testIds.sharer}
            group={group}
            index={index}
            renderItem={renderItem}
          />
        ))}
      </div>
    ) : null}
  </RailSection>
);
