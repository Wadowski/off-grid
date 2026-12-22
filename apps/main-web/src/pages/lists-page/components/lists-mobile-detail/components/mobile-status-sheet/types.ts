// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListItem } from "../../../../../../lists/items/types.js";

export type MobileStatusSheetProps = {
  readonly item: ListItem;
  readonly onSelect: (status: string) => void;
  readonly onClose: () => void;
};
