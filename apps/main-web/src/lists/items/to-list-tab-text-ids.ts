// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListType } from "@offgrid/contracts";
import type { MobileListTabTextIds } from "./types.js";

export const toListTabTextIds = (listType: ListType): MobileListTabTextIds =>
  listType === "shopping"
    ? { open: "lists.items.status.toBuy", done: "lists.items.status.bought" }
    : { open: "lists.items.status.open", done: "lists.items.status.done" };
