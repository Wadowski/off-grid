// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { NOTE_SEARCH_MATCH_LIMIT } from "../../constants.js";

export const findSearchMatchIds = async (
  tx: ModuleTransaction,
  tsquery: string,
): Promise<string[]> => {
  const rows = await tx.$queryRaw<{ note_id: string }[]>`
    SELECT note_id
      FROM notes.note
     WHERE deleted_at IS NULL
       AND to_tsvector('simple', title || ' ' || content) @@ to_tsquery('simple', ${tsquery})
     ORDER BY ts_rank(
                to_tsvector('simple', title || ' ' || content),
                to_tsquery('simple', ${tsquery})
              ) DESC,
              updated_at DESC,
              note_id
     LIMIT ${NOTE_SEARCH_MATCH_LIMIT}`;
  return rows.map((row) => row.note_id);
};
