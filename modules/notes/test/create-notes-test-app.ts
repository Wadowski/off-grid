// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import Fastify, { type FastifyInstance } from "fastify";
import { registerNotesRoutes } from "../src/http/notes/register-notes-routes.js";
import type { NotesTestDatabase } from "./types.js";

export const createNotesTestApp = async (db: NotesTestDatabase): Promise<FastifyInstance> => {
  const app = Fastify();
  await app.register(async (api) =>
    registerNotesRoutes(api, {
      db: db.db,
      currentUserId: (request) => request.headers["x-user-id"]?.toString() ?? null,
      currentFamilyId: (request) => request.headers["x-family-id"]?.toString() ?? null,
    }),
  );
  return app;
};
