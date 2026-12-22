// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const RESET_SQL = `TRUNCATE calendar.user_time_zone, calendar.event_reminder, calendar.event_guest, calendar.calendar_event, calendar.source_link, calendar.family_membership,
  calendar.location, calendar.calendar RESTART IDENTITY CASCADE`;
