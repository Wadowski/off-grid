// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FolderRow, FolderSection, Text } from "@offgrid/ui";
import { renderMobileListLink } from "../../../notes-page/render-mobile-list-link.js";
import { toListsPath } from "../../../../lists/to-lists-path.js";
import { CollectionsSharedSection } from "../collections-shared-section/collections-shared-section.js";
import type { CollectionsRowsProps } from "./types.js";

export const CollectionsRows = ({ counts, families, shared }: CollectionsRowsProps) => {
  return (
    <>
      <FolderSection
        heading={<Text variant="label" textId="lists.mobile.collectionsTitle" />}
        rows={[
          { view: "all", icon: "checklist", textId: "lists.rail.all", count: counts.all } as const,
          {
            view: "general",
            icon: "list",
            textId: "lists.rail.general",
            count: counts.general,
          } as const,
          {
            view: "shopping",
            icon: "shopping_cart",
            textId: "lists.rail.shopping",
            count: counts.shopping,
          } as const,
        ].map((row) => (
          <FolderRow
            key={row.view}
            to={toListsPath({ view: row.view })}
            icon={row.icon}
            label={<Text variant="action" textId={row.textId} />}
            count={row.count}
            testId={`lists-collection-row-${row.view}`}
            renderLink={renderMobileListLink}
          />
        ))}
        testId="lists-collections-section-collections"
      />
      <FolderSection
        heading={<Text variant="label" textId="lists.rail.spaces" />}
        rows={[
          <FolderRow
            key="personal"
            to={toListsPath({ view: "personal" })}
            icon="person"
            label={<Text variant="action" textId="lists.mobile.personalHeading" />}
            count={counts.personal}
            testId="lists-collection-row-personal"
            renderLink={renderMobileListLink}
          />,
          ...families.map((family) => (
            <FolderRow
              key={family.id}
              to={toListsPath({ view: `family-${family.id}` })}
              icon="family_restroom"
              label={<Text variant="action" value={family.name} />}
              count={counts.families.find((entry) => entry.familyId === family.id)?.count ?? 0}
              testId={`lists-collection-row-family-${family.id}`}
              renderLink={renderMobileListLink}
            />
          )),
        ]}
        testId="lists-collections-section-spaces"
      />
      <CollectionsSharedSection shared={shared} />
      <FolderSection
        heading={<Text variant="label" textId="lists.mobile.moreHeading" />}
        rows={[
          <FolderRow
            key="trash"
            to={toListsPath({ view: "trash" })}
            icon="delete"
            label={<Text variant="action" textId="lists.rail.trash" />}
            count={counts.trash}
            testId="lists-collections-row-trash"
            renderLink={renderMobileListLink}
          />,
        ]}
        testId="lists-collections-section-more"
      />
    </>
  );
};
