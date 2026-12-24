// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListItem } from "../../../../../../lists/items/types.js";

export type ListItemActionsMenuProps = {
  readonly item: ListItem;
  readonly onStatus: (status: string) => void;
  readonly onEditText: () => void;
  readonly onTrash: () => void;
};
