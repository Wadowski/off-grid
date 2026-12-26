// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

const NOTIFICATION_CATEGORIES = [
  "calendar",
  "meal-planner",
  "account-security",
  "notes",
  "lists",
] as const;

export const notificationCategorySchema = z.enum(NOTIFICATION_CATEGORIES);
