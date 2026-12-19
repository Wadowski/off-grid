// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

export const shareTargetCursorSchema = z.strictObject({
  displayName: z.string().min(1).max(100),
  userId: z.uuid(),
});
