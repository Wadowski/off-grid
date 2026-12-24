// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { RailError, RailHeader, RailSkeleton, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { LISTS_FAMILY_VIEW_PREFIX } from "../../../../lists/constants.js";
import { ListsRailLink } from "./components/lists-rail-link/lists-rail-link.js";
import { ListsSharedWithMeSection } from "./components/lists-shared-with-me-section/lists-shared-with-me-section.js";
import {
  listsRailDividerStyle,
  listsRailSectionsStyle,
  listsRailStyle,
  listsRailSubheadingStyle,
} from "./styles.js";
import type { ListsRailProps } from "./types.js";

export const ListsRail = ({ families, rail, shared, selection }: ListsRailProps) => {
  const { t } = useTranslation();
  const { counts } = rail;
  const countOfFamily = (familyId: string): number =>
    counts.families.find((entry) => entry.familyId === familyId)?.count ?? 0;

  const renderEntries = () => (
    <div style={listsRailSectionsStyle}>
      <ListsRailLink
        view="all"
        icon="checklist"
        selected={selection.view === "all"}
        count={counts.all}
        testId="rail-all"
      >
        <Text variant="body" element="span" textId="lists.rail.all" />
      </ListsRailLink>
      <ListsRailLink
        view="general"
        icon="list"
        selected={selection.view === "general"}
        count={counts.general}
        testId="rail-general"
      >
        <Text variant="body" element="span" textId="lists.rail.general" />
      </ListsRailLink>
      <ListsRailLink
        view="shopping"
        icon="shopping_cart"
        selected={selection.view === "shopping"}
        count={counts.shopping}
        testId="rail-shopping"
      >
        <Text variant="body" element="span" textId="lists.rail.shopping" />
      </ListsRailLink>
      <div style={listsRailSubheadingStyle}>
        <Text variant="label" textId="lists.rail.spaces" />
      </div>
      <ListsRailLink
        view="personal"
        icon="person"
        selected={selection.view === "personal"}
        count={counts.personal}
        testId="rail-personal"
      >
        <Text variant="body" element="span" textId="lists.rail.personal" />
      </ListsRailLink>
      {families.map((family) => {
        const view = `${LISTS_FAMILY_VIEW_PREFIX}${family.id}`;
        return (
          <ListsRailLink
            key={family.id}
            view={view}
            icon="family_restroom"
            selected={selection.view === view}
            count={countOfFamily(family.id)}
            testId={`rail-family-${family.id}`}
          >
            <Text variant="body" element="span" value={family.name} />
          </ListsRailLink>
        );
      })}
      <ListsSharedWithMeSection shared={shared} selectedListId={selection.listId} />
      <hr style={listsRailDividerStyle} />
      <ListsRailLink
        view="trash"
        icon="delete"
        selected={selection.view === "trash"}
        count={counts.trash}
        testId="rail-trash"
      >
        <Text variant="body" element="span" textId="lists.rail.trash" />
      </ListsRailLink>
    </div>
  );

  return (
    <aside style={listsRailStyle} data-testid="lists-rail">
      <RailHeader heading={<Text variant="label" element="span" textId="lists.rail.heading" />} />
      <nav aria-label={t("lists.rail.navLabel")}>
        {rail.status === "loading" ? <RailSkeleton /> : null}
        {rail.status === "failed" ? (
          <RailError
            onRetry={() => void rail.retry()}
            messageTextId="lists.rail.loadFailed"
            testId="rail-error"
          />
        ) : null}
        {rail.status === "ready" ? renderEntries() : null}
      </nav>
    </aside>
  );
};
