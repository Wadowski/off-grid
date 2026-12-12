// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect } from "react";
import { NewEventModal } from "../../../../calendar-events/new-event-modal/new-event-modal.js";
import { useCalendarTimeZone } from "../../../../calendar-views/use-calendar-time-zone.js";
import { useCalendars } from "../../../../calendars/use-calendars.js";
import { toSetTimeCalendarId } from "../../../../notes/set-time/to-set-time-calendar-id.js";
import { toSetTimeStep } from "../../../../notes/set-time/to-set-time-step.js";
import type { NoteSetTimeDialogProps } from "./types.js";

export const NoteSetTimeDialog = ({
  noteId,
  noteTitle,
  owner,
  onClose,
  onDone,
}: NoteSetTimeDialogProps) => {
  const calendars = useCalendars(true);
  const { timeZone, status: timeZoneStatus } = useCalendarTimeZone(true);
  const calendarsFailed = calendars.listStatus === "failed";

  useEffect(() => {
    if (calendarsFailed) {
      onClose();
    }
  }, [calendarsFailed, onClose]);

  if (calendars.listStatus !== "ready" || timeZoneStatus === "loading") {
    return null;
  }
  return (
    <NewEventModal
      calendars={calendars.calendars}
      timeZone={timeZone}
      onClose={onClose}
      onSaved={() => {
        onDone();
        onClose();
      }}
      initialTitle={noteTitle}
      initialCalendarId={toSetTimeCalendarId(calendars.calendars, owner)}
      afterCreate={toSetTimeStep(noteId, owner)}
    />
  );
};
