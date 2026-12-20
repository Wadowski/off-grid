// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListCardLabels, ListCardTestIds } from "@offgrid/ui";

export const LISTS_SHARED_CARD_LABELS: ListCardLabels = {
  fallbackLabel: "lists.rail.sharedWithMe",
  untitled: "lists.list.untitled",
  progress: "lists.list.progress",
  shared: "lists.list.shared",
};

export const LISTS_SHARED_CARD_TEST_IDS: ListCardTestIds = {
  card: "shared-list-card",
  label: "shared-list-card-label",
  time: "shared-list-card-time",
  title: "shared-list-card-title",
  excerpt: "shared-list-card-excerpt",
  progress: "shared-list-card-progress",
  tags: "shared-list-card-tags",
  shared: "shared-list-card-shared",
};

export const LISTS_SHARED_TYPE_TEXT_IDS = {
  general: "lists.list.typeGeneral",
  shopping: "lists.list.typeShopping",
} as const;
