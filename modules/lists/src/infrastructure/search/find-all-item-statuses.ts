// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListItemStatusRow } from "../../types.js";

export const findAllItemStatuses = (tx: ModuleTransaction): Promise<ListItemStatusRow[]> =>
  tx.listsItemStatus.findMany();
