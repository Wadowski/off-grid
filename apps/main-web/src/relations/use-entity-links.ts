// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import { webRelationsClient } from "../api/web-api-client.js";
import type { AsyncStatus } from "../async-resource/types.js";
import { isNotFoundError } from "../notes/is-not-found-error.js";
import {
  LINK_NOT_YET_VISIBLE_RETRY_DELAY_MS,
  LINK_NOT_YET_VISIBLE_RETRY_LIMIT,
} from "./constants.js";
import type {
  EntityLinkRecord,
  EntityLinkType,
  EntityLinksState,
  EntityLinksSubscribe,
} from "./types.js";

export const useEntityLinks = (
  entityType: EntityLinkType,
  entityId: string | undefined,
  familyId: string | undefined,
  subscribe: EntityLinksSubscribe,
): EntityLinksState => {
  const [links, setLinks] = useState<readonly EntityLinkRecord[]>([]);
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const [attempt, setAttempt] = useState(0);
  const silentRequest = useRef(false);
  const notYetVisibleRetries = useRef(0);

  useEffect(() => {
    if (entityId === undefined) {
      return undefined;
    }
    let current = true;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    if (silentRequest.current) {
      silentRequest.current = false;
    } else {
      setStatus("loading");
    }
    webRelationsClient
      .listCrossEntityLinks(entityType, entityId, familyId)
      .then((rows) => {
        if (current) {
          notYetVisibleRetries.current = 0;
          setLinks(rows);
          setStatus("ready");
        }
      })
      .catch((error: unknown) => {
        if (!current) {
          return;
        }
        if (
          isNotFoundError(error) &&
          notYetVisibleRetries.current < LINK_NOT_YET_VISIBLE_RETRY_LIMIT
        ) {
          notYetVisibleRetries.current += 1;
          retryTimer = setTimeout(
            () => setAttempt((count) => count + 1),
            LINK_NOT_YET_VISIBLE_RETRY_DELAY_MS,
          );
          return;
        }
        setLinks([]);
        setStatus("failed");
      });
    return () => {
      current = false;
      clearTimeout(retryTimer);
    };
  }, [entityType, entityId, familyId, attempt]);

  const retry = useCallback(() => {
    notYetVisibleRetries.current = 0;
    setAttempt((count) => count + 1);
  }, []);

  const reload = useCallback(() => {
    silentRequest.current = true;
    setAttempt((count) => count + 1);
  }, []);

  useEffect(() => subscribe(reload), [subscribe, reload]);

  if (entityId === undefined) {
    return { status: "loading", links: [], retry, reload };
  }
  return { status, links, retry, reload };
};
