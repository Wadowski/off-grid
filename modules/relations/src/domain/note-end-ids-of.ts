// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CrossEntityLinkRecord } from "../types.js";
import { noteIdsOfEndpoints } from "./note-ids-of-endpoints.js";

export const noteEndIdsOf = (link: CrossEntityLinkRecord): string[] =>
  noteIdsOfEndpoints([link.source, link.target]);
