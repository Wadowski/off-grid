// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { LIST_TITLE_MAX_LENGTH } from "./constants.js";

export const listTitleSchema = z.string().trim().max(LIST_TITLE_MAX_LENGTH);
