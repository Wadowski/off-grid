// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { contentTicketValueSchema } from "./content-ticket-value-schema.js";

export const contentTicketParamsSchema = z.object({
  ticket: contentTicketValueSchema,
});
