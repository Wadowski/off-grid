// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import {
  filterByCalendar,
  sortByStart,
  splitAllDay,
} from "../../../../calendar-views/events-by-calendar.js";
import { nextUpOf } from "../../../../calendar-views/next-up-of.js";
import { useCalendarView } from "../../../../calendar-views/use-calendar-view.js";
import { addDays } from "../../../../calendar-views/week-days.js";
import { DaySideEvent } from "./components/day-side-event/day-side-event.js";
import { daySidePanelStyle, daySideSectionStyle } from "./styles.js";
import type { DaySidePanelProps } from "./types.js";

export const DaySidePanel = ({
  date,
  todayDate,
  events,
  hidden,
  timeZone,
  now,
}: DaySidePanelProps) => {
  const { status, days } = useCalendarView("agenda", date);
  const nextUp = nextUpOf(events, date, todayDate, now);
  const tomorrowDate = addDays(date, 1);
  const following = filterByCalendar(
    days.find((day) => day.date === tomorrowDate)?.events ?? [],
    hidden,
  );
  const { allDay, timed } = splitAllDay(following);
  const tomorrow = [...allDay, ...sortByStart(timed)];

  return (
    <div style={daySidePanelStyle}>
      <section style={daySideSectionStyle} data-testid="day-next-up">
        <Text variant="label" textId="calendar.mobileViews.nextUp" />
        {nextUp === undefined ? (
          <Text variant="caption" textId="calendar.mobileViews.nothingNext" />
        ) : (
          <DaySideEvent event={nextUp} timeZone={timeZone} />
        )}
      </section>
      <section style={daySideSectionStyle} data-testid="day-tomorrow">
        <Text variant="label" textId="calendar.mobileViews.tomorrow" />
        {status === "ready" && tomorrow.length === 0 && (
          <Text variant="caption" textId="calendar.mobileViews.nothingTomorrow" />
        )}
        {tomorrow.map((event) => (
          <DaySideEvent key={event.id} event={event} timeZone={timeZone} />
        ))}
      </section>
    </div>
  );
};
