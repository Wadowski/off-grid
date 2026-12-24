// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListsListPane } from "../lists-list-pane/lists-list-pane.js";
import { ListsMobileScreen } from "../lists-mobile-screen/lists-mobile-screen.js";
import { ListsViewTitle } from "../lists-view-title/lists-view-title.js";
import type { ListsMobileListProps } from "./types.js";

export const ListsMobileList = ({ selection }: ListsMobileListProps) => (
  <ListsMobileScreen title={<ListsViewTitle view={selection.view} />} testId="lists-mobile-list">
    <ListsListPane selection={selection} />
  </ListsMobileScreen>
);
