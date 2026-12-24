// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListType } from "@offgrid/contracts";
import type { SegmentedControlOption } from "@offgrid/ui";

export const LIST_NAME_MAX_LENGTH = 200;

export const PERSONAL_PLACE_VALUE = "";

export const LIST_TYPE_OPTIONS: readonly SegmentedControlOption<ListType>[] = [
  { value: "general", labelTextId: "lists.list.typeGeneral" },
  { value: "shopping", labelTextId: "lists.list.typeShopping" },
];
