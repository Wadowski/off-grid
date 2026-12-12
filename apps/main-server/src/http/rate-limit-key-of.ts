// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyRequest } from "fastify";

const UNKNOWN_CLIENT_KEY = "unknown-client";

// The rate limiter keys each request by its client address. request.ip can be
// undefined when a trusted proxy supplies no usable address; the limiter then
// throws and the request fails with a 500. Fall back to the socket address so
// the request is limited, not failed.
export const rateLimitKeyOf = (request: FastifyRequest): string =>
  request.ip ?? request.socket.remoteAddress ?? UNKNOWN_CLIENT_KEY;
