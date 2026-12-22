// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useOutletContext } from "react-router-dom";
import { LISTS_FAMILY_VIEW_PREFIX } from "../../../../lists/constants.js";
import type { ListsOutletContext } from "../../../../lists/types.js";
import { ListsListPane } from "../lists-list-pane/lists-list-pane.js";
import { ListsMobileScreen } from "../lists-mobile-screen/lists-mobile-screen.js";
import { toMobileViewTextId } from "./to-mobile-view-text-id.js";
import type { ListsMobileListProps } from "./types.js";

export const ListsMobileList = ({ selection }: ListsMobileListProps) => {
  const { families } = useOutletContext<ListsOutletContext>();
  const family = families.find(
    (candidate) => `${LISTS_FAMILY_VIEW_PREFIX}${candidate.id}` === selection.view,
  );
  const title =
    family === undefined ? (
      <Text variant="heading" textId={toMobileViewTextId(selection.view)} />
    ) : (
      <Text variant="heading" value={family.name} />
    );

  return (
    <ListsMobileScreen title={title} testId="lists-mobile-list">
      <ListsListPane selection={selection} />
    </ListsMobileScreen>
  );
};
