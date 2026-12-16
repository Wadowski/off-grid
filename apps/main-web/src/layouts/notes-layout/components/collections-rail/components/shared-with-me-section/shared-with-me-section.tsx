// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, EmptyState, Text } from "@offgrid/ui";
import { toSharedNoteCount } from "../../../../../../notes/to-shared-note-count.js";
import { RailError } from "../rail-error/rail-error.js";
import { RailSection } from "../rail-section/rail-section.js";
import { SharerGroup } from "../sharer-group/sharer-group.js";
import { SharedSectionSkeleton } from "./components/shared-section-skeleton/shared-section-skeleton.js";
import { sharedSectionGroupsStyle } from "./styles.js";
import type { SharedWithMeSectionProps } from "./types.js";

export const SharedWithMeSection = ({ shared, selection }: SharedWithMeSectionProps) => (
  <RailSection
    icon="group"
    heading={<Text variant="label" element="span" textId="notes.rail.sharedWithMe" />}
    countLabel={
      shared.status === "ready" ? (
        <Text
          variant="caption"
          element="span"
          textId="notes.shared.count"
          values={{ count: toSharedNoteCount(shared.groups) }}
        />
      ) : null
    }
    testId="rail-shared-with-me"
  >
    {shared.status === "loading" ? <SharedSectionSkeleton /> : null}
    {shared.status === "failed" ? (
      <RailError
        onRetry={() => void shared.retry()}
        testId="rail-shared-with-me-error"
        messageTextId="notes.shared.loadFailed"
      />
    ) : null}
    {shared.status === "ready" && shared.groups.length === 0 ? (
      <EmptyState
        testId="rail-shared-empty"
        titleTextId="notes.empty.shared.title"
        hintTextId="notes.empty.shared.body"
        hintVariant="caption"
        iconName={null}
        layout="start"
        padding={cssVar("space-4")}
        role="status"
      />
    ) : null}
    {shared.status === "ready" && shared.groups.length > 0 ? (
      <div style={sharedSectionGroupsStyle}>
        {shared.groups.map((group, index) => (
          <SharerGroup
            key={group.sharedByUserId}
            group={group}
            index={index}
            selection={selection}
          />
        ))}
      </div>
    ) : null}
  </RailSection>
);
