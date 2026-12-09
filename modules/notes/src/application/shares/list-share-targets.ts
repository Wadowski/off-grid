// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { decodeShareTargetCursor } from "../../domain/shares/decode-share-target-cursor.js";
import { encodeShareTargetCursor } from "../../domain/shares/encode-share-target-cursor.js";
import { findDirectoryPage } from "../../infrastructure/shares/find-directory-page.js";
import type { NotesActor, ShareTargetPageOutcome } from "../../types.js";
import { readAsUser } from "../read-as-user.js";

export const listShareTargets = (
  db: ModuleDatabase,
  actor: NotesActor,
  query: {
    readonly query?: string | undefined;
    readonly cursor?: string | undefined;
    readonly limit: number;
  },
): Promise<ShareTargetPageOutcome> =>
  readAsUser(db, actor, async (tx): Promise<ShareTargetPageOutcome> => {
    const cursor = query.cursor === undefined ? null : decodeShareTargetCursor(query.cursor);
    if (query.cursor !== undefined && cursor === null) {
      return { outcome: "invalid-cursor" };
    }
    const rows = await findDirectoryPage(tx, actor.userId, query.query, cursor, query.limit + 1);
    const users = rows.slice(0, query.limit);
    const last = users.at(-1);
    const nextCursor =
      rows.length > query.limit && last !== undefined
        ? encodeShareTargetCursor({ displayName: last.displayName, userId: last.userId })
        : null;
    return { outcome: "found", value: { users, nextCursor } };
  });
