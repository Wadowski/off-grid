// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sortByStart, splitAllDay } from "../../../../calendar-views/events-by-calendar.js";
import { AgendaEventCard } from "../agenda-event-card/agenda-event-card.js";
import { agendaListStyle } from "./styles.js";
import type { AgendaEventListProps } from "./types.js";

export const AgendaEventList = ({ events, timeZone, labelledBy }: AgendaEventListProps) => {
  const { allDay, timed } = splitAllDay(events);
  const ordered = [...allDay, ...sortByStart(timed)];

  return (
    <ul style={agendaListStyle} aria-labelledby={labelledBy}>
      {ordered.map((event) => (
        <AgendaEventCard key={event.id} event={event} timeZone={timeZone} />
      ))}
    </ul>
  );
};
