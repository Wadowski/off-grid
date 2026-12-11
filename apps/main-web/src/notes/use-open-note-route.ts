// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toNoteLinkPath } from "./to-note-link-path.js";
import type { OpenNote } from "./types.js";

export const useOpenNoteRoute = (): OpenNote => {
  const navigate = useNavigate();
  return useCallback((noteId: string) => navigate(toNoteLinkPath(noteId)), [navigate]);
};
