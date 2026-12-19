// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

export const referenceCodeSchema = z.string().regex(/^[a-z][a-z0-9_]{0,63}$/);
