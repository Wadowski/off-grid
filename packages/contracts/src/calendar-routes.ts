// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const calendarRoutes = {
  calendars: "/calendars",
  calendar: "/calendars/:id",
  calendarEventSearch: "/calendar/events",
  calendarView: "/calendar/views/:view",
  calendarTimeZone: "/calendar/time-zone",
  calendarEvents: "/calendars/:id/events",
  calendarEvent: "/events/:id",
  eventGuests: "/events/:id/guests",
  eventGuest: "/events/:id/guests/:guestUserId",
} as const;
