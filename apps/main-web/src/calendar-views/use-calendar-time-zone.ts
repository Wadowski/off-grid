// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useState } from "react";
import { webCalendarClient } from "../api/web-api-client.js";
import { UTC_TIME_ZONE } from "./time-format.js";
import type { AsyncStatus } from "../async-resource/types.js";

export type CalendarTimeZoneState = {
  readonly status: AsyncStatus;
  readonly timeZone: string;
};

export const useCalendarTimeZone = (enabled: boolean): CalendarTimeZoneState => {
  const [timeZone, setTimeZone] = useState(UTC_TIME_ZONE);
  const [status, setStatus] = useState<AsyncStatus>("loading");

  useEffect(() => {
    if (!enabled) {
      return;
    }
    let cancelled = false;
    setStatus("loading");
    webCalendarClient
      .getTimeZone()
      .then((response) => {
        if (!cancelled) {
          setTimeZone(response.isSet ? response.timeZone : UTC_TIME_ZONE);
          setStatus("ready");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setTimeZone(UTC_TIME_ZONE);
          setStatus("failed");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return { status, timeZone };
};
