// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EmptyState } from "@offgrid/ui";
import { AgendaDay } from "./components/agenda-day/agenda-day.js";
import { agendaDaysStyle } from "./styles.js";
import type { AgendaListProps } from "./types.js";

export const AgendaList = ({ days, todayDate, timeZone }: AgendaListProps) => {
  const busyDays = days.filter((day) => day.events.length > 0);

  if (busyDays.length === 0) {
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

  return (
    <div style={agendaDaysStyle}>
      {busyDays.map((day) => (
        <AgendaDay key={day.date} day={day} todayDate={todayDate} timeZone={timeZone} />
      ))}
    </div>
  );
};
