// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListPaneSkeleton } from "@offgrid/ui";
import { LISTS_LIST_SKELETON_COUNT } from "../../../../../../lists/constants.js";

export const ListsListSkeleton = () => (
  <ListPaneSkeleton testId="lists-list-skeleton" count={LISTS_LIST_SKELETON_COUNT} />
);
