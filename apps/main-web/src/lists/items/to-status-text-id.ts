// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import { LIST_ITEM_STATUS_TEXT_IDS } from "./constants.js";

export const toStatusTextId = (status: string): ParseKeys =>
  status in LIST_ITEM_STATUS_TEXT_IDS
    ? LIST_ITEM_STATUS_TEXT_IDS[status as keyof typeof LIST_ITEM_STATUS_TEXT_IDS]
    : LIST_ITEM_STATUS_TEXT_IDS.open;
