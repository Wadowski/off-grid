// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Client } from "pg";
import type { OutboxEventRow } from "./types.js";

export const readOutboxEvents = async (admin: Client, type: string): Promise<OutboxEventRow[]> => {
  const { rows } = await admin.query<OutboxEventRow>(
    "SELECT id, type, source_version::int AS source_version, payload FROM outbox.event WHERE type = $1 ORDER BY sequence",
    [type],
  );
  return rows;
};
