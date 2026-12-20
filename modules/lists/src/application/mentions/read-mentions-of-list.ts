// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { MentionCandidate } from "@offgrid/mentions";
import { readListMentions } from "./read-list-mentions.js";

export const readMentionsOfList = async (
  tx: ModuleTransaction,
  listId: string,
): Promise<MentionCandidate[]> => (await readListMentions(tx, [listId])).get(listId) ?? [];
