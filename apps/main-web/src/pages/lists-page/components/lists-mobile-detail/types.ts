// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListItem } from "../../../../lists/items/types.js";

export type ListsMobileDetailProps = {
  readonly listId: string;
  readonly view: string;
};

export type MobileDetailTab = "open" | "done" | "links";

export type MobileDetailSheet =
  | { readonly kind: "actions"; readonly item: ListItem }
  | { readonly kind: "assignee"; readonly item: ListItem };
