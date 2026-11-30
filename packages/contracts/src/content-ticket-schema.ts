// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { timestampSchema } from "./timestamp-schema.js";
import { contentTicketValueSchema } from "./content-ticket-value-schema.js";

export const contentTicketSchema = z.object({
  ticket: contentTicketValueSchema,
  expiresAt: timestampSchema,
});
