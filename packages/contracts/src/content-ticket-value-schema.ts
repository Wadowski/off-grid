// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

export const contentTicketValueSchema = z
  .string()
  .length(43)
  .regex(/^[A-Za-z0-9_-]+$/);
