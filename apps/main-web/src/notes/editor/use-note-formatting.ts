// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useRef, useState } from "react";
import type { MutableSelection, NoteEditorMode, NoteFormat, TextChange } from "../types.js";
import type { TextChangeResult, TextSelection } from "../../text-editing/types.js";
import { applyFormat } from "./apply-format.js";
import { applyPendingSelection } from "./apply-pending-selection.js";
import { applyTextChange } from "./apply-text-change.js";
import { focusTextareaOnOpen } from "./focus-textarea-on-open.js";
import { insertLinkTemplate } from "./insert-link-template.js";
import { readElementSelection } from "./read-element-selection.js";
import { resolveSelection } from "./resolve-selection.js";

export const useNoteFormatting = (
  content: string,
  setContent: (content: string) => void,
  initialMode: NoteEditorMode,
) => {
  const [mode, setMode] = useState<NoteEditorMode>(initialMode);
  const [opensInEditMode] = useState(initialMode === "raw");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const rememberedRef = useRef<TextSelection | null>(null);
  const pendingRef = useRef<MutableSelection>({ current: null });

  useEffect(() => {
    if (mode === "raw") {
      applyPendingSelection(textareaRef.current, pendingRef.current);
    }
  }, [mode, content]);

  useEffect(() => {
    if (opensInEditMode) {
      focusTextareaOnOpen(textareaRef.current);
    }
  }, [opensInEditMode]);

  const rememberSelection = (): void => {
    const selection = readElementSelection(textareaRef.current);
    if (selection !== null) {
      rememberedRef.current = selection;
    }
  };

  const transform = (change: TextChange): void => {
    const selection = resolveSelection(textareaRef.current, rememberedRef.current, content.length);
    const result = applyTextChange(content, selection, change);
    pendingRef.current.current = result.selection;
    rememberedRef.current = result.selection;
    setContent(result.content);
    setMode("raw");
  };

  const commitTextResult = (result: TextChangeResult): void => {
    pendingRef.current.current = result.selection;
    rememberedRef.current = result.selection;
    setContent(result.content);
  };

  return {
    mode,
    setMode,
    textareaRef,
    rememberSelection,
    commitTextResult,
    applyToolbarFormat: (format: NoteFormat) => transform((edit) => applyFormat(edit, format)),
    insertLink: () => transform(insertLinkTemplate),
  };
};
