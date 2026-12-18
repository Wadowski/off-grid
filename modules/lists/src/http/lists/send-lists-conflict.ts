// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listVersionConflictSchema } from "@offgrid/contracts";
import type { FastifyReply } from "fastify";
import { LIST_VERSION_CONFLICT_MESSAGE } from "../../constants.js";

export const sendListsConflict = (reply: FastifyReply, currentVersion: number) =>
  reply.code(409).send(
    listVersionConflictSchema.parse({
      code: "VERSION_CONFLICT",
      message: LIST_VERSION_CONFLICT_MESSAGE,
      currentVersion,
    }),
  );
