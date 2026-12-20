// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListCardLabels, ListCardTestIds } from "@offgrid/ui";

export const LISTS_LIST_CARD_LABELS: ListCardLabels = {
  fallbackLabel: "lists.rail.personal",
  untitled: "lists.list.untitled",
  progress: "lists.list.progress",
  shared: "lists.list.shared",
};

export const LISTS_LIST_CARD_TEST_IDS: ListCardTestIds = {
  card: "list-card",
  label: "list-card-label",
  time: "list-card-time",
  title: "list-card-title",
  excerpt: "list-card-excerpt",
  progress: "list-card-progress",
  tags: "list-card-tags",
  shared: "list-card-shared",
};

export const LIST_TYPE_LABEL_TEXT_IDS = {
  general: "lists.list.typeGeneral",
  shopping: "lists.list.typeShopping",
} as const;
