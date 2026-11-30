// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyRequest } from "fastify";
import { describeDevice } from "../../domain/device/describe-device.js";

export const deviceLabelOf = (
  request: FastifyRequest,
  explicitLabel: string | undefined,
): string | undefined =>
  explicitLabel ?? describeDevice(request.headers["user-agent"]) ?? undefined;
