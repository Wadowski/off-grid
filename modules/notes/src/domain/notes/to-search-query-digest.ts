// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createHash } from "node:crypto";

export const toSearchQueryDigest = (text: string): string =>
  createHash("sha256").update(text, "utf8").digest("hex");
