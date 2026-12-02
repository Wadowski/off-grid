// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { useNavigate, useOutletContext } from "react-router-dom";
import { AsyncResourceView } from "../../async-resource/async-resource-view/async-resource-view.js";
import { toAsyncResource } from "../../async-resource/to-async-resource.js";
import { PageColumn } from "../../layouts/page-column/page-column.js";
import type { ShellContext } from "../../types.js";
import { CalendarListSkeleton } from "./components/calendar-list-skeleton/calendar-list-skeleton.js";
import { CalendarRow } from "./components/calendar-row/calendar-row.js";
import {
  calendarListStyle,
  calendarsHeaderStyle,
  calendarsPageStyle,
  statusStyle,
} from "./styles.js";

export const CalendarsPage = () => {
  const { calendars: calendarsState, families } = useOutletContext<ShellContext>();
  const navigate = useNavigate();
  const { calendars, listStatus } = calendarsState;

  return (
    <PageColumn>
      <div style={calendarsPageStyle}>
        <div style={calendarsHeaderStyle}>
          <Text variant="heading" textId="calendar.calendars.heading" />
          <Button
            variant="primary"
            data-testid="calendars-new"
            onClick={() => navigate("/calendar/new")}
          >
            <Text variant="action" textId="calendar.calendars.create" />
          </Button>
        </div>
        {listStatus === "failed" && (
          <div style={statusStyle} role="alert">
            <Text variant="error" textId="calendar.calendars.loadFailed" />
            <Text variant="error" textId="calendar.errors.failed" />
          </div>
        )}
        {listStatus !== "failed" && (
          <AsyncResourceView
            resource={toAsyncResource(listStatus, calendars)}
            skeleton={<CalendarListSkeleton />}
            isEmpty={(items) => items.length === 0}
            empty={<Text variant="body" textId="calendar.calendars.empty" />}
            errorTextId="calendar.calendars.loadFailed"
            onRetry={() => undefined}
          >
            {(items) => (
              <ul style={calendarListStyle} data-testid="calendar-list">
                {items.map((calendar) => (
                  <li key={calendar.id}>
                    <CalendarRow
                      calendar={calendar}
                      familyName={families.find((family) => family.id === calendar.familyId)?.name}
                    />
                  </li>
                ))}
              </ul>
            )}
          </AsyncResourceView>
        )}
      </div>
    </PageColumn>
  );
};
