// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fileParamsSchema } from "@offgrid/contracts";
import { sendNotFound, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { issueSharedCoverTicket } from "../../application/shared-covers/issue-shared-cover-ticket.js";
import type { FilesRouteContext } from "../../types.js";

export const registerCreateSharedCoverTicket = (
  api: FastifyInstance,
  context: FilesRouteContext,
): void => {
  api.post(
    "/shared-covers/:id/content-tickets",
    withUser(context.currentUserId, async (request, reply) => {
      const params = fileParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const outcome = await issueSharedCoverTicket(context.db, params.data.id, new Date());
      if (outcome.outcome === "not-found") {
        return sendNotFound(reply);
      }
      return reply.code(201).header("Cache-Control", "no-store").send({
        ticket: outcome.value.ticket,
        expiresAt: outcome.value.expiresAt.toISOString(),
      });
    }),
  );
};
