// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

export const eventSearchCursorSchema = z
  .string()
  .regex(/^[A-Za-z0-9_-]+$/)
  .transform((value) => Buffer.from(value, "base64url").toString("utf8").split("|"))
  .pipe(z.tuple([z.iso.datetime({ offset: true }), z.uuid()]))
  .transform(([startsAt, eventId]) => ({ startsAt: new Date(startsAt), eventId }));
