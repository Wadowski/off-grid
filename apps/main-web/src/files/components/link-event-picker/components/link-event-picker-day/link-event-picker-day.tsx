// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { formatLinkEventDay } from "../../../../format-link-event-day.js";
import { LinkEventPickerRow } from "../link-event-picker-row/link-event-picker-row.js";
import { linkEventPickerDayRowsStyle, linkEventPickerDayStyle } from "./styles.js";
import type { LinkEventPickerDayProps } from "./types.js";

export const LinkEventPickerDay = ({
  day,
  timeZone,
  disabled,
  onChoose,
}: LinkEventPickerDayProps) => {
  const { i18n } = useTranslation();
  const headingId = useId();

  return (
    <section
      style={linkEventPickerDayStyle}
      aria-labelledby={headingId}
      data-testid={`link-event-picker-day-${day.date}`}
    >
      <h3 id={headingId}>
        <Text variant="label" value={formatLinkEventDay(day.date, i18n.language)} />
      </h3>
      <ul style={linkEventPickerDayRowsStyle}>
        {day.rows.map((row) => (
          <li key={row.event.id}>
            <LinkEventPickerRow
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
