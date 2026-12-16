// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CalendarViewKind, calendarViewSchema } from "@offgrid/contracts";
import { useCallback, useEffect, useRef, useState } from "react";
import { webCalendarClient } from "../api/web-api-client.js";
import { subscribeEventsChanged } from "../calendar-events/subscribe-events-changed.js";
import { requestDateFor } from "./view-navigation.js";
import type { AsyncStatus } from "../async-resource/types.js";

export type CalendarViewResponse = ReturnType<typeof calendarViewSchema.parse>;
export type CalendarViewDay = CalendarViewResponse["days"][number];

export type CalendarViewState = {
  readonly status: AsyncStatus;
  readonly days: readonly CalendarViewDay[];
  readonly retry: () => void;
};

export const useCalendarView = (view: CalendarViewKind, date: string): CalendarViewState => {
  const [days, setDays] = useState<readonly CalendarViewDay[]>([]);
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const [attempt, setAttempt] = useState(0);
  const latestRequest = useRef(0);
  const loadedView = useRef<CalendarViewKind | undefined>(undefined);

  useEffect(() => {
    const request = ++latestRequest.current;
    const isLatest = () => request === latestRequest.current;
    if (loadedView.current !== view) {
      loadedView.current = undefined;
      setDays([]);
      setStatus("loading");
    } else {
      setStatus((current) => (current === "ready" ? "ready" : "loading"));
    }
    webCalendarClient
      .getCalendarView(view, requestDateFor(view, date))
      .then((response) => {
        if (isLatest()) {
          loadedView.current = view;
          setDays(response.days);
          setStatus("ready");
        }
      })
      .catch(() => {
        if (isLatest()) {
          loadedView.current = undefined;
          setDays([]);
          setStatus("failed");
        }
      });
  }, [view, date, attempt]);

  useEffect(() => subscribeEventsChanged(() => setAttempt((count) => count + 1)), []);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  return { status, days, retry };
};

export type CalendarViewEvent = CalendarViewDay["events"][number];
