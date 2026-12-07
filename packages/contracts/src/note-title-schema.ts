// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { NOTE_TITLE_MAX_LENGTH } from "./constants.js";

export const noteTitleSchema = z.string().trim().max(NOTE_TITLE_MAX_LENGTH);
