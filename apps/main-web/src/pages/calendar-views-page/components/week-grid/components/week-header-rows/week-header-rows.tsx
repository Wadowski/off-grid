// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { formatGmtOffset } from "../../../../../../calendar-views/time-format.js";
import { mondayIndexOf } from "../../../../../../calendar-views/week-days.js";
import { WeekAllDayRow } from "../week-all-day-row/week-all-day-row.js";
import { WeekDayHeader } from "../week-day-header/week-day-header.js";
import { weekDesktopDayCellStyle, weekGutterLabelStyle, weekHeaderRowStyle } from "../../styles.js";
import type { WeekHeaderRowsProps } from "./types.js";

export const WeekHeaderRows = ({
  days,
  allDay,
  dayLetters,
  selectedDate,
  todayDate,
  timeZone,
  gutter,
  desktop,
}: WeekHeaderRowsProps) => {
  const { t } = useTranslation();
  const dates = days.map((day) => day.date);

  return (
    <>
      <div data-testid="week-day-headers" style={weekHeaderRowStyle(gutter)}>
        <div style={weekGutterLabelStyle}>
          <Text
            variant="caption"
            value={t("calendar.mobileViews.gmtOffset", {
              offset: formatGmtOffset(selectedDate, timeZone),
            })}
          />
        </div>
        {days.map((day) => {
          const header = (
            <WeekDayHeader
              date={day.date}
              label={dayLetters[mondayIndexOf(day.date)] ?? ""}
              selected={day.date === selectedDate}
              today={day.date === todayDate}
              desktop={desktop}
            />
          );
          return desktop ? (
            <div key={day.date} style={weekDesktopDayCellStyle}>
              {header}
            </div>
          ) : (
            <Fragment key={day.date}>{header}</Fragment>
          );
        })}
      </div>
      {allDay.length > 0 && (
        <div>
          {allDay.map((event) => (
            <WeekAllDayRow
              key={event.id}
              event={event}
              dates={dates}
              timeZone={timeZone}
              gutter={gutter}
            />
          ))}
        </div>
      )}
    </>
  );
};
