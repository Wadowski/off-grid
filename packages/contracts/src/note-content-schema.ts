// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { NOTE_CONTENT_MAX_LENGTH } from "./constants.js";

export const noteContentSchema = z.string().max(NOTE_CONTENT_MAX_LENGTH);
