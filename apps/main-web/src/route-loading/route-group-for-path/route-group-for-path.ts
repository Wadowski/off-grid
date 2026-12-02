// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ROUTE_GROUP_LOADERS } from "../route-groups/route-group-loaders.js";
import { ROUTE_GROUP_PATH_RULES } from "../constants.js";
import type { RouteGroupPathRule } from "../types.js";

const normalizedPath = (pathname: string): string =>
  pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;

const isMatchingRule = (pathname: string, rule: RouteGroupPathRule): boolean =>
  pathname === rule.path || (rule.matchesChildren && pathname.startsWith(`${rule.path}/`));

export const routeGroupForPath = (pathname: string) => {
  const path = normalizedPath(pathname);
  const rule = ROUTE_GROUP_PATH_RULES.find((candidate) => isMatchingRule(path, candidate));
  return rule === undefined ? undefined : ROUTE_GROUP_LOADERS[rule.group];
};
