// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listItemStatusOptionsByType, type ListType } from "@offgrid/contracts";
import type { ListItemStatusOption } from "./types.js";

export const toCheckedStatus = (listType: ListType, checked: boolean): string | undefined => {
  const options: readonly ListItemStatusOption[] = listItemStatusOptionsByType[listType];
  return options.find((option) => option.isDone === checked)?.status;
};
