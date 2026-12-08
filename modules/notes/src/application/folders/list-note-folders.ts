// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { ownerForScope } from "../../domain/notes/owner-for-scope.js";
import type {
  NoteFolderListOutcome,
  NoteFolderListQuery,
  NoteFolderRecord,
  NoteOwner,
  NotesActor,
} from "../../types.js";
import { readAsUser } from "../read-as-user.js";
import { listOwnerFolders } from "./list-owner-folders.js";

export const listNoteFolders = (
  db: ModuleDatabase,
  actor: NotesActor,
  query: NoteFolderListQuery,
): Promise<NoteFolderListOutcome> =>
  readAsUser(db, actor, async (tx): Promise<NoteFolderListOutcome> => {
    if (query.scope === "family" && actor.familyId === null) {
      return { outcome: "no-family" };
    }
    const owners = requestedOwners(query.scope, actor);
    const groups: NoteFolderRecord[][] = [];
    for (const owner of owners) {
      groups.push(await listOwnerFolders(tx, owner, query.trashed));
    }
    return { outcome: "found", value: groups.flat() };
  });

const requestedOwners = (
  scope: NoteFolderListQuery["scope"],
  actor: NotesActor,
): NoteOwner[] => {
  const scopes = scope === undefined ? (["personal", "family"] as const) : ([scope] as const);
  return scopes.flatMap((item) => {
    const owner = ownerForScope(item, actor);
    return owner === null ? [] : [owner];
  });
};
