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
  onSaved,
  onCalendarsFailed,
  onPreparingChange,
}: ListEventDialogProps) => {
  const calendars = useCalendars(true);
  const { timeZone, status: timeZoneStatus } = useCalendarTimeZone(true);
  const calendarsFailed = calendars.listStatus === "failed";
  const isPreparing = calendars.listStatus === "loading" || timeZoneStatus === "loading";

  useEffect(() => {
    onPreparingChange(isPreparing);
  }, [isPreparing, onPreparingChange]);

  useEffect(() => {
    if (calendarsFailed) {
      onCalendarsFailed();
      onClose();
    }
  }, [calendarsFailed, onCalendarsFailed, onClose]);

  if (calendarsFailed || isPreparing) {
    return null;
  }
  const offered = toListEventCalendars(calendars.calendars, listFamilyId);
  return (
    <NewEventModal
      calendars={offered}
      timeZone={timeZone}
      onClose={onClose}
      onSaved={() => {
        onSaved();
        onClose();
      }}
      initialTitle={listTitle}
      initialCalendarId={toDefaultCalendarId(offered, listFamilyId)}
      createEvent={(calendarId, request) =>
        createListEvent(offered, listFamilyId, listId, calendarId, request)
      }
    />
  );
};
