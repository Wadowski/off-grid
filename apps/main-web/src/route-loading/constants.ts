// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FIRST_FAMILY_PATH, JOIN_FAMILY_PATH } from "../constants.js";
import type { RouteGroupPathRule } from "./types.js";

export const ROUTE_GROUP_PATH_RULES: ReadonlyArray<RouteGroupPathRule> = [
  { path: "/", group: "families", matchesChildren: false },
  { path: "/apps", group: "families", matchesChildren: false },
  { path: "/notifications", group: "families", matchesChildren: false },
  { path: "/families", group: "families", matchesChildren: true },
  { path: FIRST_FAMILY_PATH, group: "families", matchesChildren: false },
  { path: JOIN_FAMILY_PATH, group: "families", matchesChildren: false },
  { path: "/sign-in", group: "auth", matchesChildren: false },
  { path: "/create-account", group: "auth", matchesChildren: false },
  { path: "/forgot-password", group: "auth", matchesChildren: false },
  { path: "/reset-password", group: "auth", matchesChildren: false },
  { path: "/calendar", group: "calendar", matchesChildren: true },
  { path: "/notes", group: "notes", matchesChildren: true },
  { path: "/lists", group: "lists", matchesChildren: true },
  { path: "/files", group: "files", matchesChildren: true },
  { path: "/meals", group: "food", matchesChildren: true },
  { path: "/settings", group: "settings", matchesChildren: true },
  { path: "/admin", group: "admin", matchesChildren: true },
];
