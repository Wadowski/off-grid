// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { contentTicketParamsSchema } from "@offgrid/contracts";
import { sendNotFound } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { redeemContentTicket } from "../../application/content-tickets/redeem-content-ticket.js";
import type { FilesRouteContext } from "../../types.js";
import { respondWithFileContent } from "./respond-with-file-content.js";

export const registerGetContentByTicket = (
  api: FastifyInstance,
  context: FilesRouteContext,
): void => {
  api.get("/file-content/:ticket", async (request, reply) => {
    reply.header("Referrer-Policy", "no-referrer");
    const params = contentTicketParamsSchema.safeParse(request.params);
    if (!params.success) {
      return sendNotFound(reply);
    }
    const redeemed = await redeemContentTicket(context.db, params.data.ticket, new Date());
    if (redeemed.outcome === "not-found") {
      return sendNotFound(reply);
    }
    const { userId, fileId, versionId, disposition, genericName } = redeemed.value;
    return respondWithFileContent(
      reply,
      context,
      userId,
      { fileId, versionId, rangeHeader: request.headers.range, genericName },
      disposition,
    );
  });
};
