// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type RouteGroupName =
  "auth" | "families" | "calendar" | "notes" | "lists" | "files" | "food" | "settings" | "admin";

export type RouteGroupPathRule = {
  readonly path: string;
  readonly group: RouteGroupName;
  readonly matchesChildren: boolean;
};

export type RouteGroupPrefetchLoader = () => Promise<unknown>;
