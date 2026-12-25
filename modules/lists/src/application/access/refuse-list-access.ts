// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AccessType } from "@offgrid/access-control";
import type { ModuleTransaction } from "@offgrid/db";
import { accessRefusalOf } from "../../domain/lists/access-refusal-of.js";
import type { ListAccessRefusal, ListRow } from "../../types.js";
import { loadListAccess } from "./load-list-access.js";

export const refuseListAccess = async (
  tx: ModuleTransaction,
  list: ListRow,
  userId: string,
  required: AccessType,
): Promise<ListAccessRefusal | null> =>
  accessRefusalOf(await loadListAccess(tx, list, userId), required);
