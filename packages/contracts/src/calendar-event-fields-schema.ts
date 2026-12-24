// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { EVENT_TITLE_MAX_LENGTH } from "./constants.js";

export const eventTitleSchema = z.string().trim().min(1).max(EVENT_TITLE_MAX_LENGTH);

export const eventLocationSchema = z.string().trim().min(1).max(200);

export const eventDescriptionSchema = z.string().trim().min(1).max(2000);

export const eventDateSchema = z.iso.date().refine((value) => Number(value.slice(0, 4)) >= 1000, {
  message: "Send a date from the year 1000 onwards",
});

export const eventInstantSchema = z.iso.datetime({ offset: true });
