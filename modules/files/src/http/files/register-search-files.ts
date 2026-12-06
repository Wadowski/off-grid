// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { searchFiles } from "../../application/files/search-files.js";
import type { FilesRouteContext } from "../../types.js";
import { fileSearchRouteQuerySchema } from "./file-search-query-schema.js";
import { toFileSearchQuery } from "./to-file-search-query.js";
import { toFileSearchResult } from "./to-file-search-result.js";

export const registerSearchFiles = (api: FastifyInstance, context: FilesRouteContext): void => {
  api.get(
    "/files/search",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const query = fileSearchRouteQuerySchema.safeParse(request.query);
      if (!query.success) {
        return sendValidationFailed(reply, query.error);
      }
      const page = await searchFiles(context.db, userId, toFileSearchQuery(query.data));
      return reply.send(toFileSearchResult(page));
    }),
  );
};
