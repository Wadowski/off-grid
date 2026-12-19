// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

export const LIST_ITEM_TEXT_MAX_LENGTH = 500;

export const listItemTextSchema = z.string().trim().min(1).max(LIST_ITEM_TEXT_MAX_LENGTH);
