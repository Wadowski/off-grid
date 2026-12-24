// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { orderAllDayFirst } from "../../../../calendar-views/order-all-day-first.js";
import { AgendaEventCard } from "../agenda-event-card/agenda-event-card.js";
import { agendaListStyle } from "./styles.js";
import type { AgendaEventListProps } from "./types.js";

export const AgendaEventList = ({ events, timeZone, labelledBy }: AgendaEventListProps) => {
  const ordered = orderAllDayFirst(events);

  return (
    <ul style={agendaListStyle} aria-labelledby={labelledBy}>
      {ordered.map((event) => (
        <AgendaEventCard key={event.id} event={event} timeZone={timeZone} />
      ))}
    </ul>
  );
};
