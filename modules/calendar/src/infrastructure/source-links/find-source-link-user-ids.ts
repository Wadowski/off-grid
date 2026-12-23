// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

interface UserRow {
  readonly user_id: string;
}

export const findSourceLinkUserIds = async (
  tx: ModuleTransaction,
  input: { readonly sourceType: string; readonly after: string | null; readonly batch: number },
): Promise<string[]> => {
  const rows = await tx.$queryRaw<UserRow[]>`
    SELECT user_id FROM calendar.source_link_users(${input.sourceType}::text, ${input.after}::uuid, ${input.batch}::integer)`;
  return rows.map((row) => row.user_id);
};
