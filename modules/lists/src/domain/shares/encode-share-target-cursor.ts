// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ShareTargetCursor } from "../../types.js";

export const encodeShareTargetCursor = (cursor: ShareTargetCursor): string =>
  Buffer.from(JSON.stringify(cursor), "utf8").toString("base64url");
