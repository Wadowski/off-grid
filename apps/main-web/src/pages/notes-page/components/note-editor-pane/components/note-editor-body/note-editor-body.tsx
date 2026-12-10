// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { handleRawBlur } from "../../../../../../notes/editor/handle-raw-blur.js";
import { handleRawKeyDown } from "../../../../../../notes/editor/handle-raw-key-down.js";
import { useNoteFormatting } from "../../../../../../notes/editor/use-note-formatting.js";
import { ConflictNotice } from "../conflict-notice/conflict-notice.js";
import { EditorFooter } from "../editor-footer/editor-footer.js";
import { EditorHeader } from "../editor-header/editor-header.js";
import { FormattingToolbar } from "../formatting-toolbar/formatting-toolbar.js";
import { MarkdownPreview } from "../markdown-preview/markdown-preview.js";
import { NoteMetaLine } from "../note-meta-line/note-meta-line.js";
import { NoteTitleField } from "../note-title-field/note-title-field.js";
import { RawEditor } from "../raw-editor/raw-editor.js";
import { noteEditorBodyStyle, noteEditorStackStyle } from "./styles.js";
import type { NoteEditorBodyProps } from "./types.js";

export const NoteEditorBody = ({
  note,
  draft,
  readOnly,
  saveStatus,
  breadcrumb,
  ownerLabel,
  isFamily,
  onSetTitle,
  onSetContent,
  onFlush,
  canToggleTodo,
  onToggleTodo,
  onReload,
  onKeepCopy,
}: NoteEditorBodyProps) => {
  const formatting = useNoteFormatting(draft.content, onSetContent);
  const toolbarVisible = readOnly === false;
  return (
    <div style={noteEditorBodyStyle} data-testid="note-editor-body">
      <EditorHeader
        breadcrumb={breadcrumb}
        mode={formatting.mode}
        onModeChange={formatting.setMode}
        saveStatus={readOnly ? null : saveStatus}
        onRetrySave={onFlush}
      />
      {saveStatus === "conflict" ? (
        <ConflictNotice onReload={onReload} onKeepCopy={onKeepCopy} />
      ) : null}
      {readOnly ? <Text variant="caption" textId="notes.editor.readOnly" /> : null}
      <div style={noteEditorStackStyle}>
        <NoteMetaLine isFamily={isFamily} ownerLabel={ownerLabel} />
        <NoteTitleField
          title={draft.title}
          readOnly={readOnly || formatting.mode === "preview"}
          onChange={onSetTitle}
          onBlur={onFlush}
        />
        {formatting.mode === "preview" ? (
          <MarkdownPreview
            content={draft.content}
            todo={{ enabled: canToggleTodo, onToggle: onToggleTodo }}
          />
        ) : (
          <RawEditor
            content={draft.content}
            readOnly={readOnly}
            textareaRef={formatting.textareaRef}
            onChange={onSetContent}
            onBlur={() => handleRawBlur(formatting.rememberSelection, onFlush)}
            onSelect={formatting.rememberSelection}
            onKeyDown={(event) =>
              handleRawKeyDown(event, { readOnly, insertLink: formatting.insertLink })
            }
          />
        )}
        {toolbarVisible ? (
          <FormattingToolbar
            onFormat={formatting.applyToolbarFormat}
            onLink={formatting.insertLink}
          />
        ) : null}
      </div>
      <EditorFooter tags={note.tags} createdAt={note.createdAt} />
    </div>
  );
};
