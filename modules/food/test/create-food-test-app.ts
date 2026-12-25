// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import Fastify, { type FastifyInstance } from "fastify";
import { foodModule } from "../src/food-module.js";
import type { FoodTestDatabase } from "./types.js";

export const createFoodTestApp = async (db: FoodTestDatabase): Promise<FastifyInstance> => {
  const app = Fastify();
  await app.register(async (api) =>
    foodModule.registerRoutes(api, {
      db: db.db,
      currentUserId: (request) => request.headers["x-user-id"]?.toString() ?? null,
      currentFamilyId: (request) => request.headers["x-family-id"]?.toString() ?? null,
    }),
  );
  return app;
};
