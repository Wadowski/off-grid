// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import { webRelationsClient } from "../../api/web-api-client.js";
import type { AsyncStatus } from "../../async-resource/types.js";
import { subscribeNotesChanged } from "../subscribe-notes-changed.js";
import type { Drive } from "../../files/types.js";
import type { NoteLinkRecord, NoteLinksState } from "./types.js";

export const useNoteLinks = (noteId: string, familyId: Drive["familyId"]): NoteLinksState => {
  const [links, setLinks] = useState<readonly NoteLinkRecord[]>([]);
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const [attempt, setAttempt] = useState(0);
  const silentRequest = useRef(false);

  useEffect(() => {
    let current = true;
    if (silentRequest.current) {
      silentRequest.current = false;
    } else {
      setStatus("loading");
    }
    webRelationsClient
      .listCrossEntityLinks("note", noteId, familyId ?? undefined)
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
  }, [noteId, familyId, attempt]);

  useEffect(() => subscribeNotesChanged(() => setAttempt((count) => count + 1)), []);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  const reload = useCallback(() => {
    silentRequest.current = true;
    setAttempt((count) => count + 1);
  }, []);

  return { status, links, retry, reload };
};
