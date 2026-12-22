// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  EmptyState,
  FolderRow,
  FolderSection,
  FoldersError,
  FoldersSkeleton,
  Text,
} from "@offgrid/ui";
import { renderMobileListLink } from "../../../notes-page/render-mobile-list-link.js";
import { toListsPath } from "../../../../lists/to-lists-path.js";
import type { CollectionsSharedSectionProps } from "./types.js";

export const CollectionsSharedSection = ({ shared }: CollectionsSharedSectionProps) => {
  const heading = <Text variant="label" textId="lists.mobile.sharedHeading" />;

  if (shared.status === "loading") {
    return (
      <FolderSection
        heading={heading}
        rows={[<FoldersSkeleton key="skeleton" testId="lists-shared-skeleton" />]}
        testId="lists-collections-section-shared"
      />
    );
  }
  if (shared.status === "failed") {
    return (
      <FolderSection
        heading={heading}
        rows={[
          <FoldersError
            key="error"
            message={<Text variant="error" textId="lists.shared.loadFailed" />}
            retryLabel={<Text variant="action" textId="lists.list.retry" />}
            onRetry={() => void shared.retry()}
            testId="lists-shared-error"
            retryTestId="lists-shared-retry"
          />,
        ]}
        testId="lists-collections-section-shared"
      />
    );
  }
  return (
    <FolderSection
      heading={heading}
      rows={shared.groups.map((group) => (
        <FolderRow
          key={group.sharedByUserId}
          to={toListsPath({ view: `shared-${group.sharedByUserId}` })}
          icon="group"
          label={<Text variant="action" value={group.sharedByDisplayName} />}
          count={group.lists.length}
          testId={`lists-collection-row-shared-${group.sharedByUserId}`}
          renderLink={renderMobileListLink}
        />
      ))}
      empty={
        <EmptyState
          testId="lists-shared-empty"
          titleTextId="lists.empty.shared.title"
          hintTextId="lists.empty.shared.body"
          hintVariant="body"
          iconName="group"
          role="status"
        />
      }
      testId="lists-collections-section-shared"
    />
  );
};
