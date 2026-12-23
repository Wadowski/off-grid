// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";

export const toMarkAsTextId = (status: string): ParseKeys =>
  status === "to_buy"
    ? "lists.items.markAs.toBuy"
    : status === "bought"
      ? "lists.items.markAs.bought"
      : status === "done"
        ? "lists.items.markAs.done"
        : "lists.items.markAs.open";
