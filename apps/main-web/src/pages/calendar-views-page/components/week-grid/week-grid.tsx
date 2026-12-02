// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { splitAllDay } from "../../../../calendar-views/events-by-calendar.js";
import { zonedMomentOf } from "../../../../calendar-views/time-format.js";
import { weekGridRange } from "../../../../calendar-views/week-grid-range.js";
import { nowMinutesOnDate } from "../../../../calendar-views/timeline-layout.js";
import { weekdayLetters, weekdayShortLabels } from "../../../../calendar-views/weekday-letters.js";
import { calendarViewsFillSectionStyle } from "../../styles.js";
import { WeekDayColumn } from "./components/week-day-column/week-day-column.js";
import { WeekHeaderRows } from "./components/week-header-rows/week-header-rows.js";
import { WeekNowLine } from "./components/week-now-line/week-now-line.js";
import { MINUTES_PER_HOUR, PHONE_WEEK_SIZE } from "./constants.js";
import { useScrollbarWidth } from "./use-scrollbar-width.js";
import {
  weekBodyStyle,
  weekDesktopBodyStyle,
  weekDesktopFixedRowsStyle,
  weekDesktopPanelStyle,
  weekHourLabelStyle,
  weekHourLineStyle,
  weekPhoneScrollStyle,
} from "./styles.js";
import type { WeekGridProps } from "./types.js";

const SCROLL_MARGIN_MINUTES = 24;

const hourLabel = (hour: number): string => `${String(hour).padStart(2, "0")}:00`;

export const WeekGrid = ({
  days,
  selectedDate,
  todayDate,
  timeZone,
  now,
  size = PHONE_WEEK_SIZE,
}: WeekGridProps) => {
  const { t } = useTranslation();
  const scrollRef = useRef<HTMLDivElement>(null);
  const scrollbarWidth = useScrollbarWidth(scrollRef);
  const dates = days.map((day) => day.date);
  const allTimed = days.flatMap((day) => splitAllDay(day.events).timed);
  const allDay = dedupeById(days.flatMap((day) => splitAllDay(day.events).allDay));
  const { startHour, endHour } = weekGridRange(allTimed, timeZone);
  const hourCount = endHour - startHour;
  const bodyHeight = hourCount * size.hourPx;
  const desktop = size.card === "detailed";
  const rangeStartMinute = startHour * MINUTES_PER_HOUR;
  const earliestMinute = allTimed.reduce(
    (earliest, event) => Math.min(earliest, zonedMomentOf(event.startsAt, timeZone).minutesOfDay),
    rangeStartMinute,
  );
  const scrollTargetPx = Math.max(
    0,
    ((earliestMinute - rangeStartMinute - SCROLL_MARGIN_MINUTES) * size.hourPx) / MINUTES_PER_HOUR,
  );
  const firstDate = dates[0] ?? selectedDate;
  const dayLetters = desktop ? weekdayShortLabels(t) : weekdayLetters(t);
  const todayMinute =
    desktop && dates.includes(todayDate) ? nowMinutesOnDate(now, todayDate, timeZone) : null;

  useEffect(() => {
    if (scrollRef.current !== null) {
      scrollRef.current.scrollTop = scrollTargetPx;
    }
  }, [firstDate, scrollTargetPx]);

  const headerRows = (
    <WeekHeaderRows
      days={days}
      allDay={allDay}
      dayLetters={dayLetters}
      selectedDate={selectedDate}
      todayDate={todayDate}
      timeZone={timeZone}
      gutter={size.gutter}
      desktop={desktop}
    />
  );

  const hourGrid = (
    <div style={weekBodyStyle(bodyHeight, size.gutter)}>
      <div style={{ position: "relative" }}>
        {Array.from({ length: hourCount }, (_, index) => (
          <span key={index} style={weekHourLabelStyle(index, size.hourPx, desktop)}>
            {hourLabel(startHour + index)}
          </span>
        ))}
      </div>
      {!desktop &&
        Array.from({ length: hourCount }, (_, index) => (
          <span key={`line-${index}`} style={weekHourLineStyle(index, size)} />
        ))}
      {days.map((day) => (
        <WeekDayColumn
          key={day.date}
          date={day.date}
          events={day.events}
          startHour={startHour}
          timeZone={timeZone}
          now={now}
          hourPx={size.hourPx}
          card={size.card}
          today={day.date === todayDate}
        />
      ))}
      {todayMinute !== null && (
        <WeekNowLine
          topPx={(todayMinute - startHour * MINUTES_PER_HOUR) * (size.hourPx / MINUTES_PER_HOUR)}
          gutter={size.gutter}
          now={now}
          timeZone={timeZone}
        />
      )}
    </div>
  );

  if (!desktop) {
    return (
      <section aria-label={t("calendar.mobileViews.weekGridLabel")}>
        <div
          ref={scrollRef}
          style={weekPhoneScrollStyle(size.scrollHeight)}
          data-testid="week-grid"
        >
          {headerRows}
          {hourGrid}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label={t("calendar.mobileViews.weekGridLabel")}
      style={calendarViewsFillSectionStyle}
    >
      <div style={weekDesktopPanelStyle} data-testid="week-grid">
        <div style={weekDesktopFixedRowsStyle(scrollbarWidth)}>{headerRows}</div>
        <div
          ref={scrollRef}
          style={weekDesktopBodyStyle}
          tabIndex={size.scrollFocusable ? 0 : undefined}
          data-testid="week-grid-body"
        >
          {hourGrid}
        </div>
      </div>
    </section>
  );
};

const dedupeById = <Event extends { readonly id: string }>(events: readonly Event[]): Event[] => {
  const seen = new Set<string>();
  return events.filter((event) => {
    if (seen.has(event.id)) {
      return false;
    }
    seen.add(event.id);
    return true;
  });
};
