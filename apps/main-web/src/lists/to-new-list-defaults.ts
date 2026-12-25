// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toListsView } from "./to-lists-view.js";
import type { NewListDefaults } from "./types.js";

export const toNewListDefaults = (view: string): NewListDefaults => {
  const current = toListsView(view);
  return {
    listType: current?.kind === "shopping" ? "shopping" : "general",
    familyId: current?.kind === "family" ? current.id : null,
  };
};
