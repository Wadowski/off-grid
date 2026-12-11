// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { formatLinkEventDay } from "../../../../../files/format-link-event-day.js";
import { LinkPickerEventRow } from "../link-picker-event-row/link-picker-event-row.js";
import { linkPickerEventDayRowsStyle, linkPickerEventDayStyle } from "./styles.js";
import type { LinkPickerEventDayProps } from "./types.js";

export const LinkPickerEventDay = ({
  day,
  timeZone,
  disabled,
  onChoose,
}: LinkPickerEventDayProps) => {
  const { i18n } = useTranslation();
  const headingId = useId();

  return (
    <section
      style={linkPickerEventDayStyle}
      aria-labelledby={headingId}
      data-testid={`link-picker-day-${day.date}`}
    >
      <h3 id={headingId}>
        <Text variant="label" value={formatLinkEventDay(day.date, i18n.language)} />
      </h3>
      <ul style={linkPickerEventDayRowsStyle}>
        {day.rows.map((row) => (
          <li key={row.event.id}>
            <LinkPickerEventRow
              event={row.event}
              linked={row.linked}
              timeZone={timeZone}
              disabled={disabled}
              onChoose={onChoose}
            />
          </li>
        ))}
      </ul>
    </section>
  );
};
