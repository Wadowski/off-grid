// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useRef, useState } from "react";
import { webNotesClient } from "../../api/web-api-client.js";
import type { NoteMentionables } from "../types.js";
import { fetchNoteMentionables } from "./fetch-note-mentionables.js";
import { isMentionablesStale } from "./is-mentionables-stale.js";

const LOADING: NoteMentionables = { status: "loading", people: [] };

export const useNoteMentionables = (noteId: string, familyId: string | undefined) => {
  const [mentionables, setMentionables] = useState<NoteMentionables>(LOADING);
  const loadedAtRef = useRef<number | null>(null);
  const requestRef = useRef(0);

  const load = (): void => {
    requestRef.current += 1;
    const requestId = requestRef.current;
    void fetchNoteMentionables(webNotesClient.listNoteMentionables, noteId, familyId).then(
      (next) => {
        if (requestId !== requestRef.current) {
          return;
        }
        loadedAtRef.current = next.status === "ready" ? Date.now() : null;
        setMentionables(next);
      },
    );
  };

  useEffect(() => {
    loadedAtRef.current = null;
    setMentionables(LOADING);
    load();
    return () => {
      requestRef.current += 1;
    };
  }, [noteId, familyId]);

  const refreshIfStale = (): void => {
    if (isMentionablesStale(loadedAtRef.current, Date.now())) {
      load();
    }
  };

  return { ...mentionables, refreshIfStale };
};
