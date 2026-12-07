// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyRequest } from "fastify";
import type { NotesActor, NotesRouteContext } from "../../types.js";

export const toActor = (
  context: NotesRouteContext,
  request: FastifyRequest,
  userId: string,
): NotesActor => ({ userId, familyId: context.currentFamilyId(request) });
