// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useRef, useState } from "react";
import { fetchMentionables } from "./fetch-mentionables.js";
import { isMentionablesStale } from "./is-mentionables-stale.js";
import type { LoadMentionPeople, Mentionables } from "./types.js";

const LOADING: Mentionables = { status: "loading", people: [] };

export const useMentionables = (loadPeople: LoadMentionPeople, key: string) => {
  const [mentionables, setMentionables] = useState<Mentionables>(LOADING);
  const loadedAtRef = useRef<number | null>(null);
  const requestRef = useRef(0);

  const load = (): void => {
    requestRef.current += 1;
    const requestId = requestRef.current;
    void fetchMentionables(loadPeople).then((next) => {
      if (requestId !== requestRef.current) {
        return;
      }
      loadedAtRef.current = next.status === "ready" ? Date.now() : null;
      setMentionables(next);
    });
  };

  useEffect(() => {
    loadedAtRef.current = null;
    setMentionables(LOADING);
    load();
    return () => {
      requestRef.current += 1;
    };
  }, [key]);

  const refreshIfStale = (): void => {
    if (isMentionablesStale(loadedAtRef.current, Date.now())) {
      load();
    }
  };

  return { ...mentionables, refreshIfStale };
};
