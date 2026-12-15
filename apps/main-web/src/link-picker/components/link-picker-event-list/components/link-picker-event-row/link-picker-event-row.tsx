// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { calendarAccentColor } from "../../../../../calendars/calendar-accents.js";
import { formatLinkEventTime } from "../../../../../files/format-link-event-time.js";
import {
  linkPickerEventRowContentStyle,
  linkPickerEventRowDisabledStyle,
  linkPickerEventRowDotStyle,
  linkPickerEventRowTextStyle,
} from "./styles.js";
import type { LinkPickerEventRowProps } from "./types.js";

export const LinkPickerEventRow = ({
  event,
  linked,
  timeZone,
  disabled,
  onChoose,
}: LinkPickerEventRowProps) => {
  const { i18n } = useTranslation();
  const unavailable = linked || disabled;

  return (
    <Button
      type="button"
      variant="ghost"
      align="start"
      fullWidth
      aria-disabled={unavailable}
      data-testid={`link-picker-row-${event.id}`}
      data-linked={linked}
      onClick={() => {
        if (!unavailable) {
          onChoose(event.id, event.title);
        }
      }}
    >
      <span
        style={{
          ...linkPickerEventRowContentStyle,
          ...(unavailable ? linkPickerEventRowDisabledStyle : {}),
        }}
      >
        <span
          aria-hidden="true"
          style={linkPickerEventRowDotStyle(calendarAccentColor(event.calendarColor).background)}
        />
        <span style={linkPickerEventRowTextStyle}>
          <Text variant="body" value={event.title} />
          <span>
            {event.isAllDay ? (
              <Text variant="caption" textId="linkPicker.allDay" />
            ) : (
              <Text
                variant="caption"
                value={formatLinkEventTime(event.startsAt, timeZone, i18n.language)}
              />
            )}
          </span>
        </span>
        {linked ? <Text variant="status" textId="linkPicker.alreadyLinked" /> : null}
      </span>
    </Button>
  );
};
