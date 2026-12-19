// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

// The allowed statuses for a list type come from the server's status table (ADR 0066 section 2).
export const listItemStatusSchema = z.string().trim().min(1).max(32);
