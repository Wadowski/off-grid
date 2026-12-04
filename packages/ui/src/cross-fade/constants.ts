// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { parseCssTimeMs } from "../exit-motion/parse-css-time-ms.js";
import { tokens } from "../tokens.js";

export const SKELETON_DELAY_MS = parseCssTimeMs(tokens.motion.skeletonDelay);
