// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { CollectionCards, FolderRow, FolderSection, Text } from "@offgrid/ui";
import { renderMobileListLink } from "../../../notes-page/render-mobile-list-link.js";
import { toListsPath } from "../../../../lists/to-lists-path.js";
import { CollectionsSharedSection } from "../collections-shared-section/collections-shared-section.js";
import type { CollectionsRowsProps } from "./types.js";

export const CollectionsRows = ({ counts, families, shared }: CollectionsRowsProps) => {
  const cards = [
    {
      key: "general",
      to: toListsPath({ view: "general" }),
      icon: "list",
      count: counts.general,
      label: <Text variant="action" textId="lists.rail.general" />,
      testId: "lists-collection-row-general",
    },
    {
      key: "shopping",
      to: toListsPath({ view: "shopping" }),
      icon: "shopping_cart",
      count: counts.shopping,
      label: <Text variant="action" textId="lists.rail.shopping" />,
      testId: "lists-collection-row-shopping",
    },
  ];

  return (
    <>
      <CollectionCards cards={cards} renderLink={renderMobileListLink} />
      <FolderSection
        heading={<Text variant="label" textId="lists.mobile.personalHeading" />}
        rows={[
          <FolderRow
            key="personal"
            to={toListsPath({ view: "personal" })}
            icon="person"
            label={<Text variant="action" textId="lists.rail.all" />}
            count={counts.personal}
            testId="lists-collection-row-personal"
            renderLink={renderMobileListLink}
          />,
        ]}
        testId="lists-collections-section-personal"
      />
      {families.map((family) => (
        <FolderSection
          key={family.id}
          heading={<Text variant="label" value={family.name} />}
          rows={[
            <FolderRow
              key={family.id}
              to={toListsPath({ view: `family-${family.id}` })}
              icon="family_restroom"
              label={<Text variant="action" textId="lists.rail.all" />}
              count={counts.families.find((entry) => entry.familyId === family.id)?.count ?? 0}
              testId={`lists-collection-row-family-${family.id}`}
              renderLink={renderMobileListLink}
            />,
          ]}
          testId={`lists-collections-section-${family.id}`}
        />
      ))}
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
