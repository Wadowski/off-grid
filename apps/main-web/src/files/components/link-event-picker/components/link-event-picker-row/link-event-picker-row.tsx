// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { calendarAccentColor } from "../../../../../calendars/calendar-accents.js";
import { formatLinkEventTime } from "../../../../format-link-event-time.js";
import {
  linkEventPickerRowContentStyle,
  linkEventPickerRowDisabledStyle,
  linkEventPickerRowDotStyle,
  linkEventPickerRowTextStyle,
} from "./styles.js";
import type { LinkEventPickerRowProps } from "./types.js";

export const LinkEventPickerRow = ({
  event,
  linked,
  timeZone,
  disabled,
  onChoose,
}: LinkEventPickerRowProps) => {
  const { i18n } = useTranslation();
  const titleId = useId();
  const metaId = useId();
  const unavailable = linked || disabled;

  return (
    <Button
      type="button"
      variant="ghost"
      align="start"
      fullWidth
      aria-labelledby={titleId}
      aria-describedby={metaId}
      aria-disabled={unavailable}
      data-testid={`link-event-picker-row-${event.id}`}
      data-linked={linked}
      onClick={() => {
        if (!unavailable) {
          onChoose(event.id);
        }
      }}
    >
      <span
        style={{
          ...linkEventPickerRowContentStyle,
          ...(unavailable ? linkEventPickerRowDisabledStyle : {}),
        }}
      >
        <span
          aria-hidden="true"
          style={linkEventPickerRowDotStyle(calendarAccentColor(event.calendarColor).background)}
        />
        <span style={linkEventPickerRowTextStyle}>
          <span id={titleId}>
            <Text variant="body" value={event.title} />
          </span>
          <span id={metaId}>
            {event.isAllDay ? (
              <Text variant="caption" textId="files.links.picker.allDay" />
            ) : (
              <Text
                variant="caption"
                value={formatLinkEventTime(event.startsAt, timeZone, i18n.language)}
              />
            )}
          </span>
        </span>
        {linked ? <Text variant="status" textId="files.links.picker.alreadyLinked" /> : null}
      </span>
    </Button>
  );
};
