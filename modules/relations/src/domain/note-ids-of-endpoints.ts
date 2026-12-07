// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkEndpoint } from "../types.js";

export const noteIdsOfEndpoints = (endpoints: readonly LinkEndpoint[]): string[] => [
  ...new Set(
    endpoints
      .filter((endpoint) => endpoint.entityType === "note")
      .map((endpoint) => endpoint.entityId),
  ),
];
