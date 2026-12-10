// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import { webRelationsClient } from "../api/web-api-client.js";
import type { AsyncStatus } from "../async-resource/types.js";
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

  useEffect(() => {
    if (entityId === undefined) {
      return undefined;
    }
    let current = true;
    if (silentRequest.current) {
      silentRequest.current = false;
    } else {
      setStatus("loading");
    }
    webRelationsClient
      .listCrossEntityLinks(entityType, entityId, familyId)
      .then((rows) => {
        if (current) {
          setLinks(rows);
          setStatus("ready");
        }
      })
      .catch(() => {
        if (current) {
          setLinks([]);
          setStatus("failed");
        }
      });
    return () => {
      current = false;
    };
  }, [entityType, entityId, familyId, attempt]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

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
