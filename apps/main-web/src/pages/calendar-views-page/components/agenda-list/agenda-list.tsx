// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EmptyState } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { sortByStart, splitAllDay } from "../../../../calendar-views/events-by-calendar.js";
import { AgendaEventCard } from "../agenda-event-card/agenda-event-card.js";
import { agendaListStyle } from "./styles.js";
import type { AgendaListProps } from "./types.js";

export const AgendaList = ({ events, timeZone }: AgendaListProps) => {
  const { t } = useTranslation();

  if (events.length === 0) {
    return (
      <EmptyState
        role="status"
        testId="agenda-empty"
        titleTextId="calendar.mobileViews.agendaEmptyTitle"
        hintTextId="calendar.mobileViews.agendaEmptyHint"
        iconName="event_busy"
      />
    );
  }

  const { allDay, timed } = splitAllDay(events);
  const ordered = [...allDay, ...sortByStart(timed)];

  return (
    <ul style={agendaListStyle} aria-label={t("calendar.mobileViews.agendaListLabel")}>
      {ordered.map((event) => (
        <AgendaEventCard key={event.id} event={event} timeZone={timeZone} />
      ))}
    </ul>
  );
};
