// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EmptyState, Text } from "@offgrid/ui";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { formatDayHeading } from "../../../../../../calendar-views/time-format.js";
import { AgendaEventList } from "../../../agenda-event-list/agenda-event-list.js";
import {
  selectedDaySheetBodyStyle,
  selectedDaySheetCountStyle,
  selectedDaySheetGrabberStyle,
  selectedDaySheetHeaderStyle,
  selectedDaySheetStyle,
} from "./styles.js";
import type { SelectedDaySheetProps } from "./types.js";

export const SelectedDaySheet = ({ date, events, timeZone }: SelectedDaySheetProps) => {
  const { t } = useTranslation();
  const headingId = useId();

  return (
    <section aria-label={t("calendar.mobileViews.selectedDay")} style={selectedDaySheetStyle}>
      <span aria-hidden="true" style={selectedDaySheetGrabberStyle} />
      <div style={selectedDaySheetHeaderStyle}>
        <Text id={headingId} variant="subheading" value={formatDayHeading(date)} />
        <span style={selectedDaySheetCountStyle}>
          <Text
            variant="label"
            value={t("calendar.mobileViews.events", { count: events.length })}
          />
        </span>
      </div>
      <div style={selectedDaySheetBodyStyle}>
        {events.length === 0 ? (
          <EmptyState
            role="status"
            testId="agenda-empty"
            titleTextId="calendar.mobileViews.dayEmptyTitle"
            hintTextId="calendar.mobileViews.agendaEmptyHint"
            iconName="event_busy"
          />
        ) : (
          <AgendaEventList events={events} timeZone={timeZone} labelledBy={headingId} />
        )}
      </div>
    </section>
  );
};
