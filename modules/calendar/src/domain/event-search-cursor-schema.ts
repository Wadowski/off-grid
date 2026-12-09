// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

const startCursorParts = z
  .tuple([z.iso.datetime({ offset: true }), z.uuid()])
  .transform(([startsAt, eventId]) => ({ startsAt: new Date(startsAt), eventId }));

const searchCursorParts = z
  .tuple([z.enum(["upcoming", "past"]), z.iso.datetime({ offset: true }), z.uuid()])
  .transform(([phase, startsAt, eventId]) => ({ phase, startsAt: new Date(startsAt), eventId }));

export const eventSearchCursorSchema = z
  .string()
  .regex(/^[A-Za-z0-9_-]+$/)
  .transform((value) => Buffer.from(value, "base64url").toString("utf8").split("|"))
  .pipe(z.union([startCursorParts, searchCursorParts]));
