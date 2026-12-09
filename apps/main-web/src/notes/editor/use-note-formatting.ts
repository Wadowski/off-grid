// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useRef, useState } from "react";
import type { NoteEditorMode, NoteFormat, TextEdit, TextSelection } from "../types.js";
import { applyFormat } from "./apply-format.js";
import { insertLinkTemplate } from "./insert-link-template.js";

export const useNoteFormatting = (content: string, setContent: (content: string) => void) => {
  const [mode, setMode] = useState<NoteEditorMode>("preview");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const rememberedRef = useRef<TextSelection | null>(null);
  const pendingRef = useRef<TextSelection | null>(null);

  const currentSelection = (): TextSelection => {
    const element = textareaRef.current;
    if (element !== null) {
      return { start: element.selectionStart, end: element.selectionEnd };
    }
    return rememberedRef.current ?? { start: content.length, end: content.length };
  };

  const rememberSelection = (): void => {
    const element = textareaRef.current;
    if (element !== null) {
      rememberedRef.current = { start: element.selectionStart, end: element.selectionEnd };
    }
  };

  const transform = (change: (edit: TextEdit) => TextEdit): void => {
    const selection = currentSelection();
    const next = change({
      text: content,
      selectionStart: selection.start,
      selectionEnd: selection.end,
    });
    pendingRef.current = { start: next.selectionStart, end: next.selectionEnd };
    rememberedRef.current = pendingRef.current;
    setContent(next.text);
    setMode("raw");
  };

  useEffect(() => {
    const element = textareaRef.current;
    const pending = pendingRef.current;
    if (mode === "raw" && element !== null && pending !== null) {
      element.focus();
      element.setSelectionRange(pending.start, pending.end);
      pendingRef.current = null;
    }
  }, [mode, content]);

  return {
    mode,
    setMode,
    textareaRef,
    rememberSelection,
    applyToolbarFormat: (format: NoteFormat) => transform((edit) => applyFormat(edit, format)),
    insertLink: () => transform(insertLinkTemplate),
  };
};
