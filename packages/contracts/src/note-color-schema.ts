// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { NOTE_COLORS } from "./constants.js";

export const noteColorSchema = z.enum(NOTE_COLORS);
