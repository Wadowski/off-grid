// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { handleRawBlur } from "../../../../../../notes/editor/handle-raw-blur.js";
import { handleRawKeyDown } from "../../../../../../notes/editor/handle-raw-key-down.js";
import { useKeyboardInset } from "../../../../../../notes/editor/use-keyboard-inset.js";
import { useNoteFormatting } from "../../../../../../notes/editor/use-note-formatting.js";
import { ConflictNotice } from "../conflict-notice/conflict-notice.js";
import { EditorFooter } from "../editor-footer/editor-footer.js";
import { EditorHeader } from "../editor-header/editor-header.js";
import { FormattingToolbar } from "../formatting-toolbar/formatting-toolbar.js";
import { MarkdownPreview } from "../markdown-preview/markdown-preview.js";
import { MobileEditorHeader } from "../mobile-editor-header/mobile-editor-header.js";
import { NoteMetaLine } from "../note-meta-line/note-meta-line.js";
import { NoteEditorActions } from "../note-editor-actions/note-editor-actions.js";
import { NoteTitleField } from "../note-title-field/note-title-field.js";
import { RawEditor } from "../raw-editor/raw-editor.js";
import { SaveIndicator } from "../save-indicator/save-indicator.js";
import {
  mobileNoteEditorBodyStyle,
  mobileSaveRowStyle,
  mobileTopBarStyle,
  noteEditorBodyStyle,
  noteEditorStackStyle,
} from "./styles.js";
import { TOOLBAR_DOCKED_CLEARANCE } from "./constants.js";
import type { NoteEditorBodyProps } from "./types.js";

export const NoteEditorBody = ({
  note,
  owner,
  folder,
  draft,
  readOnly,
  saveStatus,
  breadcrumb,
  ownerLabel,
  isFamily,
  phone,
  backTarget,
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
  const keyboardInset = useKeyboardInset(phone && toolbarVisible);
  const visibleSaveStatus = readOnly ? null : saveStatus;
  const dockedBottom = `calc(${TOOLBAR_DOCKED_CLEARANCE} + ${keyboardInset}px)`;
  return (
    <div
      style={
        phone ? mobileNoteEditorBodyStyle(toolbarVisible ? dockedBottom : "0") : noteEditorBodyStyle
      }
      data-testid="note-editor-body"
    >
      {phone ? (
        <div style={mobileTopBarStyle}>
          <MobileEditorHeader
            backTo={backTarget.to}
            backLabel={backTarget.label}
            mode={formatting.mode}
            onModeChange={formatting.setMode}
            trailing={
              readOnly ? null : (
                <NoteEditorActions
                  note={note}
                  owner={owner}
                  folder={folder}
                  onFlush={onFlush}
                  onDone={onReload}
                />
              )
            }
          />
          {visibleSaveStatus === null ? null : (
            <div style={mobileSaveRowStyle}>
              <SaveIndicator status={visibleSaveStatus} onRetry={onFlush} />
            </div>
          )}
        </div>
      ) : (
        <EditorHeader
          breadcrumb={breadcrumb}
          mode={formatting.mode}
          onModeChange={formatting.setMode}
          saveStatus={visibleSaveStatus}
          onRetrySave={onFlush}
          trailing={
            readOnly ? null : (
              <NoteEditorActions
                note={note}
                owner={owner}
                folder={folder}
                onFlush={onFlush}
                onDone={onReload}
              />
            )
          }
        />
      )}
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
        {toolbarVisible && !phone ? (
          <FormattingToolbar
            onFormat={formatting.applyToolbarFormat}
            onLink={formatting.insertLink}
          />
        ) : null}
      </div>
      {toolbarVisible && phone ? (
        <FormattingToolbar
          onFormat={formatting.applyToolbarFormat}
          onLink={formatting.insertLink}
          docked
          keyboardInset={keyboardInset}
        />
      ) : null}
      <EditorFooter tags={note.tags} createdAt={note.createdAt} />
    </div>
  );
};
