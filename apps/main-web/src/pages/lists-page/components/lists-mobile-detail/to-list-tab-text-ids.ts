// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListType } from "@offgrid/contracts";
import type { MobileListTabTextIds } from "./types.js";

export const toListTabTextIds = (listType: ListType): MobileListTabTextIds =>
  listType === "shopping"
    ? { open: "lists.mobile.tabs.toBuy", done: "lists.mobile.tabs.bought" }
    : { open: "lists.mobile.tabs.open", done: "lists.mobile.tabs.done" };
