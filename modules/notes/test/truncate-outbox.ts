// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Client } from "pg";

export const truncateOutbox = async (admin: Client): Promise<void> => {
  await admin.query("TRUNCATE outbox.event, outbox.subscriber_cursor, outbox.dead_letter");
};
