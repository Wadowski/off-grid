// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { filterByCalendar } from "../../../../calendar-views/events-by-calendar.js";
import { orderAllDayFirst } from "../../../../calendar-views/order-all-day-first.js";
import { formatDayHeading } from "../../../../calendar-views/time-format.js";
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
  const { status, days, retry } = useCalendarView("agenda", date);
  const nextUp = nextUpOf(events, date, todayDate, now);
  const followingDate = addDays(date, 1);
  const followingDay = days.find((day) => day.date === followingDate);
  const following = orderAllDayFirst(filterByCalendar(followingDay?.events ?? [], hidden));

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
        {date === todayDate ? (
          <Text variant="label" textId="calendar.mobileViews.tomorrow" />
        ) : (
          <Text variant="label" value={formatDayHeading(followingDate)} />
        )}
        {status === "failed" && (
          <div role="alert" style={daySideSectionStyle}>
            <Text variant="error" textId="calendar.mobileViews.loadFailed" />
            <Button type="button" variant="ghost" onClick={retry}>
              <Text variant="action" textId="calendar.mobileViews.retry" />
            </Button>
          </div>
        )}
        {followingDay !== undefined && following.length === 0 && (
          <Text variant="caption" textId="calendar.mobileViews.nothingTomorrow" />
        )}
        {following.map((event) => (
          <DaySideEvent key={event.id} event={event} timeZone={timeZone} />
        ))}
      </section>
    </div>
  );
};
