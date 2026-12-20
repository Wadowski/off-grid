// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyRequest } from "fastify";
import { FORWARDED_HEADER_NAMES } from "./constants.js";

export const forwardedHeaders = (request: FastifyRequest): Record<string, string> =>
  Object.fromEntries(
    FORWARDED_HEADER_NAMES.flatMap((name) => {
      const value = request.headers[name];
      return typeof value === "string" ? [[name, value]] : [];
    }),
  );
