// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyRequest } from "fastify";
import { API_PREFIX } from "./constants.js";
import { forwardedHeaders } from "./forwarded-headers.js";
import type { InProcessMethod, InProcessResponse } from "./types.js";

export const callApiInProcess = (
  request: FastifyRequest,
  method: InProcessMethod,
  path: string,
  payload?: unknown,
): Promise<InProcessResponse> =>
  request.server.inject({
    method,
    url: `${API_PREFIX}${path}`,
    headers: forwardedHeaders(request),
    remoteAddress: request.ip,
    payload: payload as object | undefined,
  });
