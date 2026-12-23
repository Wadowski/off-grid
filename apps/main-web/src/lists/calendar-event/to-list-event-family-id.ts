// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Calendar } from "../../calendars/types.js";

export const toListEventFamilyId = (
  calendar: Calendar | undefined,
  listFamilyId: string | null,
): string | undefined => calendar?.familyId ?? listFamilyId ?? undefined;
