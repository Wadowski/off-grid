// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EmptyState, Text } from "@offgrid/ui";
import { FolderSection } from "../../../../lists/folder-section/folder-section.js";
import { SharedSharerRow } from "../shared-sharer-row/shared-sharer-row.js";
import { SharedSharersError } from "./components/shared-sharers-error/shared-sharers-error.js";
import { SharedSharersSkeleton } from "./components/shared-sharers-skeleton/shared-sharers-skeleton.js";
import type { SharedSharersSectionProps } from "./types.js";

export const SharedSharersSection = ({ shared }: SharedSharersSectionProps) => {
  const heading = <Text variant="label" textId="notes.rail.sharedWithMe" />;
  if (shared.status === "loading") {
    return (
      <FolderSection
        heading={heading}
        rows={[<SharedSharersSkeleton key="skeleton" />]}
        testId="folders-section-shared"
      />
    );
  }
  if (shared.status === "failed") {
    return (
      <FolderSection
        heading={heading}
        rows={[<SharedSharersError key="error" onRetry={() => void shared.retry()} />]}
        testId="folders-section-shared"
      />
    );
  }
  return (
    <FolderSection
      heading={heading}
      rows={shared.groups.map((group) => (
        <SharedSharerRow key={group.sharedByUserId} group={group} />
      ))}
      empty={
        <EmptyState
          testId="folders-empty-shared"
          titleTextId="notes.empty.shared.title"
          hintTextId="notes.empty.shared.body"
          hintVariant="body"
          iconName="group"
          role="status"
        />
      }
      testId="folders-section-shared"
    />
  );
};
