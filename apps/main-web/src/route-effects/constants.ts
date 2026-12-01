// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

export const scrollPositionsStorageKey = "og-route-scroll-positions";

export const scrollPositionsSchema = z.record(z.string(), z.number());
