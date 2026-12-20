// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FAMILY_HEADER } from "../../constants.js";

export const API_PREFIX = "/api";

export const FORWARDED_HEADER_NAMES = ["authorization", FAMILY_HEADER, "x-trace-id"] as const;
