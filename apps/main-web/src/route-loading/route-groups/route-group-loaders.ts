// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { loadAdminPages } from "./load-admin-pages.js";
import { loadAuthPages } from "./load-auth-pages.js";
import { loadCalendarPages } from "./load-calendar-pages.js";
import { loadFamilyPages } from "./load-family-pages.js";
import { loadFoodPages } from "./load-food-pages.js";
import { loadFilesPages } from "./load-files-pages.js";
import { loadListsPages } from "./load-lists-pages.js";
import { loadNotesPages } from "./load-notes-pages.js";
import { loadSettingsPages } from "./load-settings-pages.js";
import type { RouteGroupName } from "../types.js";

export const ROUTE_GROUP_LOADERS = {
  auth: loadAuthPages,
  families: loadFamilyPages,
  calendar: loadCalendarPages,
  notes: loadNotesPages,
  lists: loadListsPages,
  files: loadFilesPages,
  food: loadFoodPages,
  settings: loadSettingsPages,
  admin: loadAdminPages,
} as const satisfies Record<RouteGroupName, () => Promise<unknown>>;
