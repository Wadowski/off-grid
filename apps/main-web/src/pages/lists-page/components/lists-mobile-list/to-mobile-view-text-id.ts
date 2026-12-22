// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";

export const toMobileViewTextId = (view: string): ParseKeys => {
  if (view === "general") {
    return "lists.rail.general";
  }
  if (view === "shopping") {
    return "lists.rail.shopping";
  }
  if (view === "personal") {
    return "lists.rail.personal";
  }
  if (view === "trash") {
    return "lists.rail.trash";
  }
  return "lists.rail.all";
};
