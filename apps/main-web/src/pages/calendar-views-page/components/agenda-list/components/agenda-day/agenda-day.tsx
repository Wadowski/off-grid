// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { formatDayHeading } from "../../../../../../calendar-views/time-format.js";
import {
  addDays,
  weekDayLabel,
  weekDayNumber,
} from "../../../../../../calendar-views/week-days.js";
import { AgendaEventList } from "../../../agenda-event-list/agenda-event-list.js";
import {
  agendaDayBadgeStyle,
  agendaDayEventsStyle,
  agendaDayHeadingStyle,
  agendaDayStyle,
} from "./styles.js";
import type { AgendaDayProps } from "./types.js";

export const AgendaDay = ({ day, todayDate, timeZone }: AgendaDayProps) => {
  const today = day.date === todayDate;
  const tomorrow = day.date === addDays(todayDate, 1);
  const headingId = `agenda-day-heading-${day.date}`;

  return (
    <section style={agendaDayStyle} data-testid={`agenda-day-${day.date}`}>
      <div aria-hidden="true" style={agendaDayBadgeStyle(today)}>
        <Text variant="caption" value={weekDayLabel(day.date)} />
        <Text variant="subheading" element="span" value={String(weekDayNumber(day.date))} />
      </div>
      <div style={agendaDayEventsStyle}>
        <h2 id={headingId} style={agendaDayHeadingStyle}>
          {today && <Text variant="caption" textId="calendar.views.today" />}
          {tomorrow && <Text variant="caption" textId="calendar.mobileViews.tomorrow" />}
          {!today && !tomorrow && <Text variant="caption" value={formatDayHeading(day.date)} />}
        </h2>
        <AgendaEventList events={day.events} timeZone={timeZone} labelledBy={headingId} />
      </div>
    </section>
  );
};
