// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sharedNotesGroupListSchema } from "@offgrid/contracts";
import { withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listSharedWithMe } from "../../application/shares/list-shared-with-me.js";
import type { NotesRouteContext } from "../../types.js";
import { toActor } from "../notes/to-actor.js";
import { toSharedNotesGroups } from "./to-shared-notes-groups.js";

export const registerListSharedWithMe = (
  api: FastifyInstance,
  context: NotesRouteContext,
): void => {
  api.get(
    "/notes/shared-with-me",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const groups = await listSharedWithMe(context.db, toActor(context, request, userId));
      return reply.send(sharedNotesGroupListSchema.parse(toSharedNotesGroups(groups)));
    }),
  );
};
