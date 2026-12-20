// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListItemsNotice } from "../../../../../../lists/items/types.js";

export type ListItemNoticeProps = {
  readonly notice: Exclude<ListItemsNotice, "none">;
  readonly onDismiss: () => void;
};
