// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useState } from "react";
import { z } from "zod";
import { readLocalStorageJson } from "../local-storage/read-local-storage-json.js";
import { writeLocalStorageJson } from "../local-storage/write-local-storage-json.js";
import { NOTES_VIEW_PREFERENCE_KEY } from "./constants.js";
import type { NoteViewMode } from "./types.js";

const noteViewModeSchema = z.enum(["list", "grid"]);

export const useNotesViewMode = (): readonly [NoteViewMode, (mode: NoteViewMode) => void] => {
  const [mode, setMode] = useState<NoteViewMode>(
    () => readLocalStorageJson(NOTES_VIEW_PREFERENCE_KEY, noteViewModeSchema) ?? "list",
  );

  const changeMode = useCallback((next: NoteViewMode) => {
    setMode(next);
    writeLocalStorageJson(NOTES_VIEW_PREFERENCE_KEY, next);
  }, []);

  return [mode, changeMode];
};
