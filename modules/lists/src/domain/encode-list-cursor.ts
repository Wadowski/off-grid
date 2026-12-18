// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListCursor } from "../types.js";

export const encodeListCursor = (cursor: ListCursor): string =>
  Buffer.from(JSON.stringify(cursor), "utf8").toString("base64url");
