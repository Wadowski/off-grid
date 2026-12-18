// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

const LIST_TYPES = ["general", "shopping"] as const;

export const listTypeSchema = z.enum(LIST_TYPES);
