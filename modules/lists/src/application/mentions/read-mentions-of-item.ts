// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { MentionCandidate } from "@offgrid/mentions";
import { readItemMentions } from "./read-item-mentions.js";

export const readMentionsOfItem = async (
  tx: ModuleTransaction,
  itemId: string,
): Promise<MentionCandidate[]> => (await readItemMentions(tx, [itemId])).get(itemId) ?? [];
