// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyRequest } from "fastify";
import type { ListsActor, ListsRouteContext } from "../../types.js";

export const toActor = (
  context: ListsRouteContext,
  request: FastifyRequest,
  userId: string,
): ListsActor => ({ userId, familyId: context.currentFamilyId(request) });
