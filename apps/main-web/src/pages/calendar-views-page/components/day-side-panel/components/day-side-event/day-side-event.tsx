// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useEventOpenProps } from "../../../../../../calendar-events/use-event-open-props.js";
import { formatClockTime } from "../../../../../../calendar-views/time-format.js";
import { calendarAccentColor } from "../../../../../../calendars/calendar-accents.js";
import { daySideEventStyle } from "./styles.js";
import type { DaySideEventProps } from "./types.js";

export const DaySideEvent = ({ event, timeZone }: DaySideEventProps) => {
  const open = useEventOpenProps(event.id);

  return (
    <div
      {...open}
      className="og-focusable"
      style={daySideEventStyle(calendarAccentColor(event.calendarColor).background)}
    >
      <Text variant="label" value={event.title} />
      {event.isAllDay ? (
        <Text variant="caption" textId="calendar.mobileViews.allDay" />
      ) : (
        <Text variant="caption" value={formatClockTime(event.startsAt, timeZone)} />
      )}
    </div>
  );
};
