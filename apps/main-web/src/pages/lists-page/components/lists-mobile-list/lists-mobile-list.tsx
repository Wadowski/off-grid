// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useOutletContext } from "react-router-dom";
import { toViewListCount } from "../../../../lists/to-view-list-count.js";
import type { ListsOutletContext } from "../../../../lists/types.js";
import { ListsListPane } from "../lists-list-pane/lists-list-pane.js";
import { ListsMobileScreen } from "../lists-mobile-screen/lists-mobile-screen.js";
import { ListsViewTitle } from "../lists-view-title/lists-view-title.js";
import { NewListBar } from "../new-list-bar/new-list-bar.js";
import type { ListsMobileListProps } from "./types.js";

export const ListsMobileList = ({ selection }: ListsMobileListProps) => {
  const { rail } = useOutletContext<ListsOutletContext>();

  return (
    <ListsMobileScreen title={<ListsViewTitle view={selection.view} />} testId="lists-mobile-list">
      <ListsListPane selection={selection} />
      <NewListBar view={selection.view} count={toViewListCount(rail.counts, selection.view)} />
    </ListsMobileScreen>
  );
};
