// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import { webRelationsClient } from "../../api/web-api-client.js";
import type { AsyncStatus } from "../../async-resource/types.js";
import { subscribeEventsChanged } from "../subscribe-events-changed.js";
import type { EventLinkRecord, EventLinksState } from "./types.js";

export const useEventLinks = (
  eventId: string | undefined,
  familyId: string | undefined,
): EventLinksState => {
  const [links, setLinks] = useState<readonly EventLinkRecord[]>([]);
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const [attempt, setAttempt] = useState(0);
  const silentRequest = useRef(false);

  useEffect(() => {
    if (eventId === undefined) {
      return undefined;
    }
    let current = true;
    if (silentRequest.current) {
      silentRequest.current = false;
    } else {
      setStatus("loading");
    }
    webRelationsClient
      .listCrossEntityLinks("calendar-event", eventId, familyId)
      .then((rows) => {
        if (current) {
          setLinks(rows);
          setStatus("ready");
        }
      })
      .catch(() => {
        if (current) {
          setStatus("failed");
        }
      });
    return () => {
      current = false;
    };
  }, [eventId, familyId, attempt]);

  useEffect(() => subscribeEventsChanged(() => setAttempt((count) => count + 1)), []);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  const reload = useCallback(() => {
    silentRequest.current = true;
    setAttempt((count) => count + 1);
  }, []);

  if (eventId === undefined) {
    return { status: "loading", links: [], retry, reload };
  }
  return { status, links, retry, reload };
};
