// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { contentTicketRequestSchema, fileParamsSchema } from "@offgrid/contracts";
import { sendNotFound, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { issueContentTicket } from "../../application/content-tickets/issue-content-ticket.js";
import type { FilesRouteContext } from "../../types.js";
import { sendContentIsFolder } from "./send-content-is-folder.js";

export const registerCreateContentTicket = (
  api: FastifyInstance,
  context: FilesRouteContext,
): void => {
  api.post(
    "/files/:id/content-tickets",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = fileParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = contentTicketRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      const outcome = await issueContentTicket(
        { db: context.db },
        userId,
        {
          fileId: params.data.id,
          versionId: body.data.versionId ?? null,
          disposition: body.data.disposition,
          genericName: false,
        },
        new Date(),
      );
      if (outcome.outcome === "not-found") {
        return sendNotFound(reply);
      }
      if (outcome.outcome === "folder") {
        return sendContentIsFolder(reply);
      }
      return reply.code(201).header("Cache-Control", "no-store").send({
        ticket: outcome.value.ticket,
        expiresAt: outcome.value.expiresAt.toISOString(),
      });
    }),
  );
};
