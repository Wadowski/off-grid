// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect } from "react";
import { NewEventModal } from "../../../../calendar-events/new-event-modal/new-event-modal.js";
import { useCalendarTimeZone } from "../../../../calendar-views/use-calendar-time-zone.js";
import { toDefaultCalendarId } from "../../../../calendars/to-default-calendar-id.js";
import { useCalendars } from "../../../../calendars/use-calendars.js";
import { createListEvent } from "../../../../lists/calendar-event/create-list-event.js";
import { toListEventCalendars } from "../../../../lists/calendar-event/to-list-event-calendars.js";
import type { ListEventDialogProps } from "./types.js";

export const ListEventDialog = ({
  listId,
  listTitle,
  listFamilyId,
  onClose,
  onCalendarProblem,
  onPreparingChange,
}: ListEventDialogProps) => {
  const calendars = useCalendars(true);
  const { timeZone, status: timeZoneStatus } = useCalendarTimeZone(true);
  const calendarsFailed = calendars.listStatus === "failed";
  const isPreparing = calendars.listStatus === "loading" || timeZoneStatus === "loading";

  useEffect(() => {
    onPreparingChange(isPreparing);
  }, [isPreparing, onPreparingChange]);

  const offered = toListEventCalendars(calendars.calendars, listFamilyId);
  const noneOffered = !calendarsFailed && !isPreparing && offered.length === 0;

  useEffect(() => {
    if (calendarsFailed || noneOffered) {
      onCalendarProblem(calendarsFailed ? "load-failed" : "none-offered");
      onClose();
    }
  }, [calendarsFailed, noneOffered, onCalendarProblem, onClose]);

  if (calendarsFailed || isPreparing || noneOffered) {
    return null;
  }
  return (
    <NewEventModal
      calendars={offered}
      timeZone={timeZone}
      onClose={onClose}
      onSaved={onClose}
      initialTitle={listTitle}
      initialCalendarId={toDefaultCalendarId(offered, listFamilyId)}
      createEvent={(calendarId, request) =>
        createListEvent(offered, listFamilyId, listId, calendarId, request)
      }
    />
  );
};
