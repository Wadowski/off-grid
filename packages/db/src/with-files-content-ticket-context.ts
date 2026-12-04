// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SettingExecutor } from "./types.js";

export const withFilesContentTicketContext = async (
  tx: SettingExecutor,
  ticketHash: string,
): Promise<void> => {
  await tx.$executeRawUnsafe(
    "SELECT set_config('app.files_content_ticket_hash', $1, true)",
    ticketHash,
  );
};
