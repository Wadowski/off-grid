// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListPaneEnd } from "@offgrid/ui";
import { LISTS_LIST_END_LABELS, LISTS_LIST_END_TEST_IDS } from "./constants.js";
import type { ListsListEndProps } from "./types.js";

export const ListsListEnd = (props: ListsListEndProps) => (
  <ListPaneEnd {...props} labels={LISTS_LIST_END_LABELS} testIds={LISTS_LIST_END_TEST_IDS} />
);
