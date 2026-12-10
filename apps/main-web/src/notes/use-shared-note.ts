// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { isNotFoundError } from "./is-not-found-error.js";
import { loadSharedNote } from "./load-shared-note.js";
import type { SharedNote, SharedNoteState, SharedNoteStatus } from "./types.js";

export const useSharedNote = (noteId: string, onNotShared: () => void): SharedNoteState => {
  const [status, setStatus] = useState<SharedNoteStatus>("loading");
  const [note, setNote] = useState<SharedNote | null>(null);
  const [attempt, setAttempt] = useState(0);
  const onNotSharedRef = useRef(onNotShared);

  useEffect(() => {
    onNotSharedRef.current = onNotShared;
  });

  useEffect(() => {
    let active = true;
    setStatus("loading");
    setNote(null);
    loadSharedNote(noteId)
      .then((loaded) => {
        if (active) {
          setNote(loaded);
          setStatus("ready");
        }
      })
      .catch((error: unknown) => {
        if (!active) {
          return;
        }
        if (isNotFoundError(error)) {
          setStatus("notShared");
          onNotSharedRef.current();
          return;
        }
        setStatus("failed");
      });
    return () => {
      active = false;
    };
  }, [noteId, attempt]);

  const retry = useCallback(() => setAttempt((current) => current + 1), []);

  return useMemo(() => ({ status, note, retry }), [status, note, retry]);
};
