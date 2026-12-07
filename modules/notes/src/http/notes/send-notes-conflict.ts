// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteVersionConflictSchema } from "@offgrid/contracts";
import type { FastifyReply } from "fastify";
import { VERSION_CONFLICT_MESSAGE } from "../../constants.js";

export const sendNotesConflict = (reply: FastifyReply, currentVersion: number) =>
  reply.code(409).send(
    noteVersionConflictSchema.parse({
      code: "VERSION_CONFLICT",
      message: VERSION_CONFLICT_MESSAGE,
      currentVersion,
    }),
  );
