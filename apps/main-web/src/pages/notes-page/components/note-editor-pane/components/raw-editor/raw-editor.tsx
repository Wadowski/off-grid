// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text, Textarea, VisuallyHidden } from "@offgrid/ui";
import { NOTE_CONTENT_MAX_LENGTH } from "@offgrid/contracts";
import type { RawEditorProps } from "./types.js";

export const RawEditor = ({
  content,
  readOnly,
  textareaRef,
  combobox,
  onChange,
  onBlur,
  onSelect,
  onKeyDown,
}: RawEditorProps) => {
  return (
    <Textarea
      ref={textareaRef}
      label={
        <VisuallyHidden>
          <Text variant="caption" textId="notes.editor.rawLabel" />
        </VisuallyHidden>
      }
      variant="bare"
      mono
      data-testid="note-raw-editor"
      value={content}
      readOnly={readOnly}
      maxLength={NOTE_CONTENT_MAX_LENGTH}
      spellCheck={false}
      role={combobox.expanded ? "combobox" : undefined}
      aria-autocomplete={combobox.expanded ? "list" : undefined}
      aria-expanded={combobox.expanded ? true : undefined}
      aria-controls={combobox.expanded ? combobox.listId : undefined}
      aria-activedescendant={combobox.activeOptionId}
      onChange={(event) => onChange(event.target.value)}
      onBlur={onBlur}
      onSelect={onSelect}
      onKeyDown={onKeyDown}
    />
  );
};
